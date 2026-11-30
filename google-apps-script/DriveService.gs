/**
 * DriveService.gs — comunicação com a Google Drive API v3.
 *
 * Usamos UrlFetchApp + o token OAuth do próprio dono do script
 * (ScriptApp.getOAuthToken). O token NUNCA sai do servidor.
 *
 * Por que a Drive API REST em vez de só DriveApp?
 * DriveApp.createFile exige o arquivo inteiro em memória (limite prático ~50 MB).
 * A API REST oferece "upload resumable": o arquivo é enviado em pedaços
 * para uma sessão no Drive, e o Apps Script apenas repassa cada pedaço.
 */

const DRIVE_API_URL = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_API_URL = 'https://www.googleapis.com/upload/drive/v3';

const MEDIA_FIELDS =
  'id,name,mimeType,size,createdTime,properties,description,' +
  'imageMediaMetadata(width,height,rotation),videoMediaMetadata(width,height,durationMillis)';

function driveFetch_(url, options) {
  const headers = Object.assign(
    { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    options.headers || {},
  );
  const request = Object.assign({}, options, {
    headers: headers,
    muteHttpExceptions: true,
    // Essencial: a Drive API responde "308 Resume Incomplete" entre os pedaços.
    followRedirects: false,
  });
  return UrlFetchApp.fetch(url, request);
}

function driveJson_(url, options) {
  const response = driveFetch_(url, options);
  const code = response.getResponseCode();
  if (code >= 200 && code < 300) {
    const text = response.getContentText();
    return text ? JSON.parse(text) : {};
  }
  throw driveError_(response);
}

/** Converte erros da Drive API em AppError com mensagens amigáveis. */
function driveError_(response) {
  const code = response.getResponseCode();
  let reason = '';
  let message = '';
  try {
    const error = JSON.parse(response.getContentText()).error || {};
    message = error.message || '';
    reason = (error.errors && error.errors[0] && error.errors[0].reason) || '';
  } catch (err) {
    message = response.getContentText().slice(0, 200);
  }
  console.error('Drive API HTTP ' + code + ' [' + reason + '] ' + message);

  if (reason === 'storageQuotaExceeded') {
    return new AppError(
      'STORAGE_FULL',
      'O espaço de armazenamento das fotos do casamento acabou. Avise os noivos.',
      false,
    );
  }
  if (code === 429 || code >= 500 || /rateLimitExceeded/i.test(reason)) {
    return new AppError('DRIVE_UNAVAILABLE', 'O Google Drive está instável no momento.', true);
  }
  if (code === 404) {
    return new AppError(
      'DRIVE_NOT_FOUND',
      'Pasta ou arquivo não encontrado no Google Drive. Verifique DRIVE_FOLDER_ID.',
      false,
    );
  }
  if (code === 401 || code === 403) {
    return new AppError(
      'DRIVE_FORBIDDEN',
      'O servidor não tem permissão para acessar o Google Drive. Reautorize o script.',
      false,
    );
  }
  return new AppError('DRIVE_ERROR', 'Falha ao comunicar com o Google Drive (HTTP ' + code + ').', true);
}

function getHeader_(response, name) {
  const headers = response.getHeaders();
  const wanted = name.toLowerCase();
  for (const key in headers) {
    if (key.toLowerCase() === wanted) {
      const value = headers[key];
      return Array.isArray(value) ? value[0] : value;
    }
  }
  return null;
}

/**
 * Abre uma sessão de upload resumable e devolve a URL da sessão.
 * A URL fica guardada apenas no servidor (ela permite gravar bytes no arquivo).
 */
function createUploadSession_(meta) {
  const response = driveFetch_(
    DRIVE_UPLOAD_API_URL + '/files?uploadType=resumable&supportsAllDrives=true',
    {
      method: 'post',
      contentType: 'application/json; charset=UTF-8',
      headers: {
        'X-Upload-Content-Type': meta.mimeType,
        'X-Upload-Content-Length': String(meta.size),
      },
      payload: JSON.stringify({
        name: meta.name,
        mimeType: meta.mimeType,
        parents: [meta.folderId],
        description: meta.description,
        properties: meta.properties,
        appProperties: meta.appProperties,
      }),
    },
  );

  if (response.getResponseCode() !== 200) throw driveError_(response);

  const location = getHeader_(response, 'Location');
  if (!location) {
    throw new AppError('DRIVE_ERROR', 'O Google Drive não abriu a sessão de envio.', true);
  }
  return location;
}

/** Envia um pedaço para a sessão. */
function putUploadChunk_(sessionUri, bytes, offset, totalSize, mimeType) {
  const end = offset + bytes.length - 1;
  const response = driveFetch_(sessionUri, {
    method: 'put',
    contentType: mimeType,
    payload: bytes,
    headers: { 'Content-Range': 'bytes ' + offset + '-' + end + '/' + totalSize },
  });
  return interpretSessionResponse_(response);
}

/** Pergunta ao Drive quantos bytes da sessão já foram recebidos. */
function querySessionStatus_(sessionUri, totalSize) {
  const response = driveFetch_(sessionUri, {
    method: 'put',
    payload: '',
    headers: { 'Content-Range': 'bytes */' + totalSize },
  });
  return interpretSessionResponse_(response);
}

/** Cancela uma sessão (usado quando o conteúdo é rejeitado). */
function cancelUploadSession_(sessionUri) {
  try {
    driveFetch_(sessionUri, { method: 'delete' });
  } catch (err) {
    console.warn('Falha ao cancelar sessão: ' + err);
  }
}

function interpretSessionResponse_(response) {
  const code = response.getResponseCode();

  if (code === 200 || code === 201) {
    const file = JSON.parse(response.getContentText() || '{}');
    return { complete: true, fileId: file.id };
  }
  if (code === 308) {
    // Ex.: "Range: bytes=0-4194303" → próximo byte esperado = 4194304
    const range = getHeader_(response, 'Range');
    const match = range && /bytes=0-(\d+)/.exec(range);
    return { complete: false, nextOffset: match ? Number(match[1]) + 1 : 0 };
  }
  if (code === 404 || code === 410) {
    throw new AppError('UPLOAD_EXPIRED', 'A sessão de envio expirou. Envie o arquivo novamente.', false);
  }
  throw driveError_(response);
}

/**
 * Torna UM arquivo visível para quem tiver o link (somente leitura).
 * A pasta continua privada; ninguém recebe permissão de edição.
 * Decisão aprovada pelos noivos: necessária para a galeria funcionar sem login.
 */
function makeFilePublic_(fileId) {
  driveJson_(
    DRIVE_API_URL + '/files/' + encodeURIComponent(fileId) + '/permissions?supportsAllDrives=true',
    {
      method: 'post',
      contentType: 'application/json; charset=UTF-8',
      payload: JSON.stringify({ role: 'reader', type: 'anyone', allowFileDiscovery: false }),
    },
  );
}

function getFileMetadata_(fileId) {
  return driveJson_(
    DRIVE_API_URL +
      '/files/' +
      encodeURIComponent(fileId) +
      '?supportsAllDrives=true&fields=' +
      encodeURIComponent(MEDIA_FIELDS),
    { method: 'get' },
  );
}

/** Metadados usados para autorizar a remoção (appProperties só são visíveis a este script). */
function getFileForDeletion_(fileId) {
  return driveJson_(
    DRIVE_API_URL +
      '/files/' +
      encodeURIComponent(fileId) +
      '?supportsAllDrives=true&fields=' +
      encodeURIComponent('id,parents,trashed,appProperties'),
    { method: 'get' },
  );
}

/** Remove o acesso "qualquer pessoa com o link" (ignora se já não existir). */
function removePublicAccess_(fileId) {
  const response = driveFetch_(
    DRIVE_API_URL +
      '/files/' +
      encodeURIComponent(fileId) +
      '/permissions/anyoneWithLink?supportsAllDrives=true',
    { method: 'delete' },
  );
  const code = response.getResponseCode();
  if (code !== 204 && code !== 200 && code !== 404) throw driveError_(response);
}

/** Move para a lixeira (recuperável pelos noivos no Drive). */
function trashFile_(fileId) {
  driveJson_(DRIVE_API_URL + '/files/' + encodeURIComponent(fileId) + '?supportsAllDrives=true', {
    method: 'patch',
    contentType: 'application/json; charset=UTF-8',
    payload: JSON.stringify({ trashed: true }),
  });
}

/** Lista fotos e vídeos da pasta, do mais recente para o mais antigo. */
function listFolderMedia_(folderId, pageSize, pageToken) {
  const params = {
    q:
      "'" + folderId + "' in parents and trashed = false and " +
      "(mimeType contains 'image/' or mimeType contains 'video/')",
    orderBy: 'createdTime desc',
    pageSize: String(pageSize),
    fields: 'nextPageToken,files(' + MEDIA_FIELDS + ')',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  };
  if (pageToken) params.pageToken = pageToken;
  return driveJson_(DRIVE_API_URL + '/files?' + toQueryString_(params), { method: 'get' });
}

/** Recusa o envio se a conta não tiver espaço para o arquivo. */
function ensureStorageAvailable_(size) {
  try {
    const limit = DriveApp.getStorageLimit();
    const used = DriveApp.getStorageUsed();
    if (limit > 0 && used + size > limit) {
      throw new AppError(
        'STORAGE_FULL',
        'O espaço de armazenamento das fotos do casamento acabou. Avise os noivos.',
        false,
      );
    }
  } catch (err) {
    if (err instanceof AppError) throw err;
    console.warn('Não foi possível verificar o armazenamento: ' + err);
  }
}

function toQueryString_(params) {
  return Object.keys(params)
    .map(function (key) {
      return encodeURIComponent(key) + '=' + encodeURIComponent(params[key]);
    })
    .join('&');
}
