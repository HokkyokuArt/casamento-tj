/**
 * Configuração pública lida das variáveis VITE_* (.env).
 * Tudo aqui vai para o navegador: nunca coloque segredos em variáveis VITE_.
 */

const env = import.meta.env;

function toPositiveNumber(value: string | undefined, fallback: number): number {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

/** "2026-12-19" → Date local (meia-noite), sem o deslocamento de fuso de `new Date(string)`. */
function parseLocalDate(value: string | undefined, fallback: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((value || fallback).trim());
  const [, year, month, day] = match ?? /^(\d{4})-(\d{2})-(\d{2})$/.exec(fallback)!;
  return new Date(Number(year), Number(month) - 1, Number(day));
}

export const config = {
  appName: env.VITE_APP_NAME?.trim() || 'Tiemi & Jean',
  weddingDate: parseLocalDate(env.VITE_WEDDING_DATE, '2026-12-19'),
  appsScriptUrl: env.VITE_GOOGLE_APPS_SCRIPT_URL?.trim() ?? '',
  maxFileSizeBytes: toPositiveNumber(env.VITE_MAX_FILE_SIZE_MB, 50) * 1024 * 1024,
  maxFilesPerUpload: Math.floor(toPositiveNumber(env.VITE_MAX_FILES_PER_UPLOAD, 10)),
  /** Dados do Pix para presentes. São públicos por natureza: aparecem no QR Code. */
  pix: {
    key: env.VITE_PIX_KEY?.trim() || '52bc84be-6f55-493d-85cd-034129c635e2',
    holderName: env.VITE_PIX_HOLDER_NAME?.trim() || 'Fernanda Tiemi Kumizaki',
    city: env.VITE_PIX_CITY?.trim() || 'Maringá',
  },
} as const;
