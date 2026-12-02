import { getDictionary } from '../i18n';
import { config } from '../config';
import { formatBytes } from './format';

/** Tipos aceitos (espelha ALLOWED_MEDIA do Apps Script). */
const ACCEPTED: Record<string, { label: string; kind: 'IMAGE' | 'VIDEO' }> = {
  'image/jpeg': { label: 'JPG', kind: 'IMAGE' },
  'image/png': { label: 'PNG', kind: 'IMAGE' },
  'image/webp': { label: 'WebP', kind: 'IMAGE' },
  'image/heic': { label: 'HEIC', kind: 'IMAGE' },
  'image/heif': { label: 'HEIF', kind: 'IMAGE' },
  'video/mp4': { label: 'MP4', kind: 'VIDEO' },
  'video/quicktime': { label: 'MOV', kind: 'VIDEO' },
};

const EXTENSION_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  mov: 'video/quicktime',
  qt: 'video/quicktime',
};

/** Valor do atributo `accept` do <input type="file">. */
export const FILE_INPUT_ACCEPT = [
  ...Object.keys(ACCEPTED),
  ...Object.keys(EXTENSION_TO_MIME).map((ext) => `.${ext}`),
].join(',');

export const ACCEPTED_FORMATS_LABEL = 'JPG, PNG, WebP, HEIC, MP4 e MOV';

/**
 * Alguns navegadores não informam o tipo de HEIC/MOV (`file.type` vazio
 * ou "application/octet-stream"). Nesses casos deduzimos pela extensão.
 */
export function resolveMimeType(file: File): string | null {
  let type = file.type.toLowerCase();
  if (type === 'image/jpg' || type === 'image/pjpeg') type = 'image/jpeg';
  if (ACCEPTED[type]) return type;

  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  return EXTENSION_TO_MIME[extension] ?? null;
}

export function getMediaKind(mimeType: string): 'IMAGE' | 'VIDEO' {
  return ACCEPTED[mimeType]?.kind ?? 'IMAGE';
}

/** Navegadores sem suporte a HEIC (todos exceto Safari) não conseguem pré-visualizar. */
export function canPreviewInBrowser(mimeType: string): boolean {
  if (mimeType === 'image/heic' || mimeType === 'image/heif') {
    return /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
  }
  return true;
}

/** Retorna a mensagem de erro, ou null se o arquivo for aceito. */
export function validateFile(file: File, mimeType: string | null): string | null {
  const { fileErrors, formats } = getDictionary().upload;
  if (!mimeType) return fileErrors.format(formats);
  if (file.size === 0) return fileErrors.empty;
  if (file.size > config.maxFileSizeBytes) return fileErrors.tooLarge(formatBytes(config.maxFileSizeBytes));
  return null;
}
