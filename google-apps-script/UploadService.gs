/**
 * UploadService.gs — fluxo de envio em pedaços (chunks).
 *
 *   1. uploadStart  → valida nome/tipo/tamanho, reserva um número sequencial,
 *                     abre a sessão resumable no Drive e devolve um uploadId.
 *   2. uploadChunk  → recebe um pedaço em base64 e repassa ao Drive.
 *                     Devolve o próximo offset esperado ou COMPLETE.
 *   3. uploadStatus → usado após falhas de rede: pergunta ao Drive quantos
 *                     bytes já chegaram, para o navegador retomar dali.
 *   4. deleteMedia  → remove um arquivo, mediante o código de remoção que só
 *                     o navegador de quem enviou recebeu (ver abaixo).
 *
 * Remoção pelo próprio convidado (sem login):
 *   - No uploadStart o servidor gera um código aleatório (deleteToken) e o devolve
 *     apenas para quem está enviando.
 *   - No Drive guardamos somente o SHA-256 do código, em appProperties
 *     (propriedades privadas deste script — não aparecem para outros apps nem na galeria).
 *   - Para remover, o navegador apresenta o código; o servidor compara os hashes.
 *     Sem o código, ninguém consegue apagar o arquivo de outra pessoa.
 *
 * Estado das sessões:
 *   - pendentes: Propriedades do script (persistentes), chave "upload_<id>"
 *   - concluídas: CacheService por 6 h (para respostas idempotentes em reenvios)
 */

const UPLOAD_KEY_PREFIX = 'upload_';
const DONE_KEY_PREFIX = 'done_';
const SEQUENCE_PROPERTY = 'FILE_SEQUENCE';
const DONE_CACHE_SECONDS = 6 * 60 * 60;

function startUpload_(body) {
  const settings = requireSettings_();
  if (!settings.uploadsEnabled) {
    throw new AppError('UPLOADS_DISABLED', 'O envio de fotos está temporariamente desativado.', false);
  }

  const authorName = sanitizeAuthorName_(body.authorName);
  const file = validateFileInfo_(body, settings);
  ensureStorageAvailable_(file.size);

  const sequence = reserveUploadSlot_(settings);
  const createdAt = new Date();
  const fileName = buildFileName_(authorName, createdAt, sequence, file.extension);

  const deleteToken = generateDeleteToken_();

  const sessionUri = createUploadSession_({
    name: fileName,
    mimeType: file.mimeType,
    size: file.size,
    folderId: settings.folderId,
    description: 'Enviado por ' + authorName + ' pelo site do casamento.',
    properties: {
      app: APP_ID,
      author: truncateUtf8_(authorName, 110), // Drive: chave + valor ≤ 124 bytes
      uploadedAt: createdAt.toISOString(),
    },
    appProperties: { deleteKey: hashDeleteToken_(deleteToken) },
  });

  const uploadId = Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperty(
    UPLOAD_KEY_PREFIX + uploadId,
    JSON.stringify({
      sessionUri: sessionUri,
      fileName: fileName,
      mimeType: file.mimeType,
      size: file.size,
      createdAt: createdAt.getTime(),
    }),
  );

  cleanupStaleSessions_();

  return {
    uploadId: uploadId,
    fileName: fileName,
    chunkSizeBytes: CHUNK_SIZE_BYTES,
    deleteToken: deleteToken,
  };
}

function uploadChunk_(body) {
  const uploadId = requireUploadId_(body.uploadId);
  const done = getCompletedUpload_(uploadId);
  if (done) return { status: 'COMPLETE', media: done };

  const session = loadPendingSession_(uploadId);
  const offset = Number(body.offset);
  const bytes = decodeChunk_(body.data);
  validateChunk_(bytes, offset, session);

  if (offset === 0 && !isValidFileSignature_(bytes, session.mimeType)) {
    cancelUploadSession_(session.sessionUri);
    PropertiesService.getScriptProperties().deleteProperty(UPLOAD_KEY_PREFIX + uploadId);
    throw new AppError(
      'INVALID_FILE_CONTENT',
      'O conteúdo do arquivo não corresponde a uma foto ou vídeo válido.',
      false,
    );
  }

  const result = putUploadChunk_(session.sessionUri, bytes, offset, session.size, session.mimeType);
  return handleSessionResult_(uploadId, result);
}

function getUploadStatus_(body) {
  const uploadId = requireUploadId_(body.uploadId);
  const done = getCompletedUpload_(uploadId);
  if (done) return { status: 'COMPLETE', media: done };

  const session = loadPendingSession_(uploadId);
  const result = querySessionStatus_(session.sessionUri, session.size);
  return handleSessionResult_(uploadId, result);
}

function handleSessionResult_(uploadId, result) {
  if (!result.complete) return { status: 'IN_PROGRESS', nextOffset: result.nextOffset };
  return { status: 'COMPLETE', media: finalizeUpload_(uploadId, result.fileId) };
}

/** Executado uma vez quando o Drive confirma o arquivo completo. */
function finalizeUpload_(uploadId, fileId) {
  if (!fileId) throw new AppError('DRIVE_ERROR', 'O Drive não informou o arquivo criado.', true);

  makeFilePublic_(fileId);
  const media = toMedia_(getFileMetadata_(fileId));

  CacheService.getScriptCache().put(DONE_KEY_PREFIX + uploadId, JSON.stringify(media), DONE_CACHE_SECONDS);
  PropertiesService.getScriptProperties().deleteProperty(UPLOAD_KEY_PREFIX + uploadId);
  invalidateGalleryCache_();
  return media;
}

// ---------------------------------------------------------------------------
// Remoção pelo próprio convidado
// ---------------------------------------------------------------------------

function deleteMedia_(body) {
  const settings = requireSettings_();
  const fileId = typeof body.fileId === 'string' ? body.fileId : '';
  const token = typeof body.deleteToken === 'string' ? body.deleteToken : '';
  if (!/^[A-Za-z0-9_-]{10,200}$/.test(fileId) || !/^[0-9a-f]{64}$/.test(token)) {
    throw new AppError('BAD_REQUEST', 'Pedido de remoção inválido.', false);
  }

  const forbidden = new AppError(
    'DELETE_FORBIDDEN',
    'Só é possível remover arquivos enviados por você, neste aparelho.',
    false,
  );

  let file;
  try {
    file = getFileForDeletion_(fileId);
  } catch (err) {
    if (err instanceof AppError && err.code === 'DRIVE_NOT_FOUND') throw forbidden;
    throw err;
  }

  const storedKey = (file.appProperties || {}).deleteKey;
  const inFolder = (file.parents || []).indexOf(settings.folderId) !== -1;
  if (!inFolder || !storedKey || !safeEquals_(storedKey, hashDeleteToken_(token))) throw forbidden;

  if (!file.trashed) {
    // Primeiro tira o link público (some na hora), depois move para a lixeira:
    // os noivos ainda conseguem recuperar o arquivo no Drive por 30 dias.
    removePublicAccess_(fileId);
    trashFile_(fileId);
    invalidateGalleryCache_();
  }
  return { deleted: true, id: fileId };
}

function generateDeleteToken_() {
  // Dois UUID v4 aleatórios → 64 caracteres hexadecimais (~244 bits de entropia)
  return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').toLowerCase();
}

function hashDeleteToken_(token) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token, Utilities.Charset.UTF_8);
  return Utilities.base64EncodeWebSafe(digest);
}

/** Comparação em tempo constante (não revela quantos caracteres coincidem). */
function safeEquals_(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// ---------------------------------------------------------------------------
// Sessões
// ---------------------------------------------------------------------------

function requireUploadId_(value) {
  if (typeof value !== 'string' || !/^[0-9a-f-]{36}$/i.test(value)) {
    throw new AppError('BAD_REQUEST', 'Identificador de envio inválido.', false);
  }
  return value;
}

function getCompletedUpload_(uploadId) {
  const cached = CacheService.getScriptCache().get(DONE_KEY_PREFIX + uploadId);
  return cached ? JSON.parse(cached) : null;
}

function loadPendingSession_(uploadId) {
  const raw = PropertiesService.getScriptProperties().getProperty(UPLOAD_KEY_PREFIX + uploadId);
  if (!raw) {
    throw new AppError('UPLOAD_NOT_FOUND', 'Envio não encontrado ou expirado. Envie o arquivo novamente.', false);
  }
  return JSON.parse(raw);
}

/** Remove sessões abandonadas há mais de 24 h (executa em ~10% dos envios). */
function cleanupStaleSessions_() {
  if (Math.random() > 0.1) return;
  try {
    const props = PropertiesService.getScriptProperties();
    const all = props.getProperties();
    const now = Date.now();
    Object.keys(all).forEach(function (key) {
      if (key.indexOf(UPLOAD_KEY_PREFIX) !== 0) return;
      try {
        if (now - JSON.parse(all[key]).createdAt > PENDING_UPLOAD_TTL_MS) props.deleteProperty(key);
      } catch (err) {
        props.deleteProperty(key);
      }
    });
  } catch (err) {
    console.warn('Limpeza de sessões falhou: ' + err);
  }
}

// ---------------------------------------------------------------------------
// Numeração, limite por hora e nome do arquivo
// ---------------------------------------------------------------------------

/**
 * Sob um lock global: aplica o limite de envios por hora e reserva o
 * próximo número sequencial. Garante nomes únicos mesmo com envios simultâneos.
 */
function reserveUploadSlot_(settings) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    throw new AppError('BUSY', 'Muitos envios ao mesmo tempo. Tentando novamente…', true);
  }
  try {
    const cache = CacheService.getScriptCache();
    const hourKey = 'rate_' + Utilities.formatDate(new Date(), TIMEZONE, 'yyyyMMddHH');
    const count = Number(cache.get(hourKey) || 0);
    if (count >= settings.maxUploadsPerHour) {
      throw new AppError(
        'RATE_LIMITED',
        'Recebemos muitos arquivos na última hora. Tente novamente em alguns minutos.',
        false,
      );
    }
    cache.put(hourKey, String(count + 1), 2 * 60 * 60);

    const props = PropertiesService.getScriptProperties();
    const sequence = Number(props.getProperty(SEQUENCE_PROPERTY) || 0) + 1;
    props.setProperty(SEQUENCE_PROPERTY, String(sequence));
    return sequence;
  } finally {
    lock.releaseLock();
  }
}

/** Ex.: "Jean Silva" → "Jean_Silva_2026-12-19_001.jpg" */
function buildFileName_(authorName, date, sequence, extension) {
  const slug =
    authorName
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^A-Za-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40) || 'Convidado';
  const day = Utilities.formatDate(date, TIMEZONE, 'yyyy-MM-dd');
  return slug + '_' + day + '_' + String(sequence).padStart(3, '0') + '.' + extension;
}

function truncateUtf8_(text, maxBytes) {
  let result = '';
  let bytes = 0;
  for (const char of text) {
    const size = encodeURIComponent(char).replace(/%[0-9A-F]{2}/g, '_').length;
    if (bytes + size > maxBytes) break;
    result += char;
    bytes += size;
  }
  return result;
}
