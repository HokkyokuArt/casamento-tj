/**
 * ValidationService.gs — validação de tudo que chega do navegador.
 * O frontend também valida, mas o servidor é a única fonte confiável.
 */

/** Limpa e valida o nome do convidado. */
function sanitizeAuthorName_(value) {
  if (typeof value !== 'string') {
    throw new AppError('INVALID_NAME', 'Informe seu nome.', false);
  }

  const name = value
    .normalize('NFC')
    .replace(/[\u0000-\u001F\u007F-\u009F<>{}\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (name.length < AUTHOR_NAME_MIN_LENGTH) {
    throw new AppError(
      'INVALID_NAME',
      'O nome precisa ter pelo menos ' + AUTHOR_NAME_MIN_LENGTH + ' caracteres.',
      false,
    );
  }
  if (name.length > AUTHOR_NAME_MAX_LENGTH) {
    throw new AppError(
      'INVALID_NAME',
      'O nome pode ter no máximo ' + AUTHOR_NAME_MAX_LENGTH + ' caracteres.',
      false,
    );
  }
  if (!/\p{L}/u.test(name)) {
    throw new AppError('INVALID_NAME', 'O nome precisa conter letras.', false);
  }
  return name;
}

/** Valida nome original, tipo MIME e tamanho declarados para um arquivo. */
function validateFileInfo_(body, settings) {
  const originalName = typeof body.fileName === 'string' ? body.fileName.trim() : '';
  if (!originalName || originalName.length > ORIGINAL_FILE_NAME_MAX_LENGTH) {
    throw new AppError('INVALID_FILE', 'Nome de arquivo inválido.', false);
  }

  const mimeType = normalizeMimeType_(body.mimeType);
  const media = ALLOWED_MEDIA[mimeType];
  if (!media) {
    throw new AppError(
      'INVALID_TYPE',
      'Formato não aceito (' + (body.mimeType || 'desconhecido') + '). Envie JPG, PNG, WebP, HEIC, MP4 ou MOV.',
      false,
    );
  }

  const size = Number(body.size);
  if (!Number.isInteger(size) || size <= 0) {
    throw new AppError('INVALID_FILE', 'Tamanho de arquivo inválido.', false);
  }
  if (size > settings.maxFileSizeBytes) {
    throw new AppError(
      'FILE_TOO_LARGE',
      'Arquivo maior que o limite de ' + Math.round(settings.maxFileSizeBytes / 1048576) + ' MB.',
      false,
    );
  }

  return {
    originalName: originalName,
    mimeType: mimeType,
    size: size,
    mediaType: media.mediaType,
    extension: media.extension,
  };
}

function normalizeMimeType_(value) {
  const mimeType = String(value || '').trim().toLowerCase();
  if (mimeType === 'image/jpg' || mimeType === 'image/pjpeg') return 'image/jpeg';
  if (mimeType === 'image/heic-sequence') return 'image/heic';
  if (mimeType === 'image/heif-sequence') return 'image/heif';
  return mimeType;
}

/** Decodifica o pedaço em base64 enviado pelo navegador. */
function decodeChunk_(data) {
  if (typeof data !== 'string' || !data) {
    throw new AppError('INVALID_CHUNK', 'Pedaço do arquivo ausente.', false);
  }
  try {
    return Utilities.base64Decode(data);
  } catch (err) {
    throw new AppError('INVALID_CHUNK', 'Pedaço do arquivo corrompido.', true);
  }
}

/** Confere posição e tamanho do pedaço em relação ao arquivo declarado. */
function validateChunk_(bytes, offset, session) {
  if (!Number.isInteger(offset) || offset < 0) {
    throw new AppError('INVALID_CHUNK', 'Posição do pedaço inválida.', false);
  }
  const length = bytes.length;
  if (length === 0 || length > CHUNK_SIZE_BYTES) {
    throw new AppError('INVALID_CHUNK', 'Tamanho do pedaço inválido.', false);
  }
  if (offset + length > session.size) {
    throw new AppError('INVALID_CHUNK', 'O pedaço ultrapassa o tamanho declarado do arquivo.', false);
  }
  const isLastChunk = offset + length === session.size;
  if (!isLastChunk && length % DRIVE_CHUNK_ALIGNMENT !== 0) {
    throw new AppError('INVALID_CHUNK', 'Pedaços intermediários devem ser múltiplos de 256 KiB.', false);
  }
}

/**
 * Confere a "assinatura" (magic bytes) do início do arquivo.
 * Impede que um arquivo qualquer seja enviado fingindo ser foto ou vídeo.
 */
function isValidFileSignature_(bytes, mimeType) {
  const b = function (index) {
    return index < bytes.length ? bytes[index] & 0xff : -1;
  };
  const ascii = function (start, length) {
    let text = '';
    for (let i = start; i < start + length; i++) text += String.fromCharCode(b(i));
    return text;
  };

  switch (mimeType) {
    case 'image/jpeg':
      return b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff;
    case 'image/png':
      return b(0) === 0x89 && ascii(1, 3) === 'PNG';
    case 'image/webp':
      return ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP';
    case 'image/heic':
    case 'image/heif':
      return ascii(4, 4) === 'ftyp';
    case 'video/mp4':
    case 'video/quicktime':
      // MP4/MOV são contêineres ISO-BMFF; MOVs antigos podem começar por outros "atoms".
      return ['ftyp', 'moov', 'mdat', 'wide', 'free', 'skip', 'pnot'].indexOf(ascii(4, 4)) !== -1;
    default:
      return false;
  }
}
