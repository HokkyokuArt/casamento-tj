/**
 * Config.gs — constantes e leitura das configurações do projeto.
 *
 * Valores ajustáveis ficam nas PROPRIEDADES DO SCRIPT
 * (Configurações do projeto → Propriedades do script), nunca no código:
 *
 *   DRIVE_FOLDER_ID       (obrigatório) ID da pasta do casamento no Google Drive
 *   MAX_FILE_SIZE_MB      (opcional, padrão 50)   tamanho máximo por arquivo
 *   MAX_UPLOADS_PER_HOUR  (opcional, padrão 300)  limite global de arquivos por hora
 *   UPLOADS_ENABLED       (opcional, padrão true) "false" desliga novos envios
 */

const APP_ID = 'casamento-tiemi-jean';
const TIMEZONE = 'America/Sao_Paulo';

/** Nome exibido para arquivos colocados manualmente na pasta pelos noivos. */
const DEFAULT_AUTHOR_NAME = 'Tiemi & Jean';

/**
 * Tamanho de cada pedaço (chunk) enviado pelo navegador.
 * A Drive API exige múltiplos de 256 KiB (exceto o último pedaço).
 * 4 MiB → ~5,6 MB em base64 por requisição: seguro para o Apps Script e
 * pequeno o bastante para reenviar rápido em conexões móveis instáveis.
 */
const DRIVE_CHUNK_ALIGNMENT = 256 * 1024;
const CHUNK_SIZE_BYTES = 16 * DRIVE_CHUNK_ALIGNMENT; // 4 MiB

const AUTHOR_NAME_MIN_LENGTH = 2;
const AUTHOR_NAME_MAX_LENGTH = 60;
const ORIGINAL_FILE_NAME_MAX_LENGTH = 255;

const GALLERY_DEFAULT_PAGE_SIZE = 24;
const GALLERY_MAX_PAGE_SIZE = 60;
const GALLERY_CACHE_SECONDS = 60;

/** Sessões de upload não concluídas são descartadas depois deste prazo. */
const PENDING_UPLOAD_TTL_MS = 24 * 60 * 60 * 1000;

/** Tipos aceitos → tipo de mídia e extensão usada no nome final do arquivo. */
const ALLOWED_MEDIA = {
  'image/jpeg': { mediaType: 'IMAGE', extension: 'jpg' },
  'image/png': { mediaType: 'IMAGE', extension: 'png' },
  'image/webp': { mediaType: 'IMAGE', extension: 'webp' },
  'image/heic': { mediaType: 'IMAGE', extension: 'heic' },
  'image/heif': { mediaType: 'IMAGE', extension: 'heif' },
  'video/mp4': { mediaType: 'VIDEO', extension: 'mp4' },
  'video/quicktime': { mediaType: 'VIDEO', extension: 'mov' },
};

const DEFAULT_SETTINGS = {
  MAX_FILE_SIZE_MB: 50,
  MAX_UPLOADS_PER_HOUR: 300,
};

/** Lê as Propriedades do script (uma única leitura por execução). */
function getSettings_() {
  const props = PropertiesService.getScriptProperties().getProperties();
  return {
    folderId: String(props.DRIVE_FOLDER_ID || '').trim(),
    maxFileSizeBytes:
      toPositiveNumber_(props.MAX_FILE_SIZE_MB, DEFAULT_SETTINGS.MAX_FILE_SIZE_MB) * 1024 * 1024,
    maxUploadsPerHour: Math.floor(
      toPositiveNumber_(props.MAX_UPLOADS_PER_HOUR, DEFAULT_SETTINGS.MAX_UPLOADS_PER_HOUR),
    ),
    uploadsEnabled: String(props.UPLOADS_ENABLED || 'true').trim().toLowerCase() !== 'false',
  };
}

/** Igual a getSettings_, mas falha com mensagem clara se a pasta não estiver configurada. */
function requireSettings_() {
  const settings = getSettings_();
  if (!settings.folderId) {
    throw new AppError(
      'NOT_CONFIGURED',
      'O servidor ainda não foi configurado (DRIVE_FOLDER_ID ausente nas Propriedades do script).',
      false,
    );
  }
  if (!/^[A-Za-z0-9_-]{10,}$/.test(settings.folderId)) {
    throw new AppError('NOT_CONFIGURED', 'DRIVE_FOLDER_ID tem um formato inválido.', false);
  }
  return settings;
}

function toPositiveNumber_(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}
