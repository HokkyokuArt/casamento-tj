/**
 * Comunicação com o Web App do Google Apps Script.
 * É o ÚNICO módulo que faz requisições HTTP; os componentes usam estas funções.
 *
 * Estratégia de comunicação (CORS):
 * - O Apps Script não responde a OPTIONS, então só usamos "requisições simples":
 *   GET com query string e POST com `Content-Type: text/plain` (corpo JSON).
 *   Nada de headers customizados nem `application/json`, que disparariam preflight.
 * - O Google responde com 302 → script.googleusercontent.com, que devolve o JSON
 *   com `Access-Control-Allow-Origin: *`. O `fetch` segue o redirecionamento sozinho.
 * - Não usamos XMLHttpRequest com `upload.onprogress`: ouvir eventos de upload
 *   também força preflight. O progresso é medido a cada pedaço (chunk) confirmado.
 *
 * Visualização: os arquivos são compartilhados individualmente como
 * "qualquer pessoa com o link: leitor", então imagens e vídeos são carregados
 * direto dos servidores do Google, sem passar pelo Apps Script.
 */

import { config } from '../config';
import { getCurrentLang, getDictionary } from '../i18n';
import type { GalleryPage, Media, ServerHealth } from '../types/media';

// ---------------------------------------------------------------------------
// Erros
// ---------------------------------------------------------------------------

export class AppsScriptError extends Error {
  readonly code: string;
  readonly retryable: boolean;

  constructor(code: string, message: string, retryable = false) {
    super(message);
    this.name = 'AppsScriptError';
    this.code = code;
    this.retryable = retryable;
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

/**
 * Mensagem de erro para mostrar ao convidado, no idioma atual.
 * Em português, usa a mensagem original (o servidor já responde em português);
 * em japonês, traduz pelo código do erro.
 */
export function getErrorMessage(error: unknown): string {
  const dictionary = getDictionary();
  if (getCurrentLang() === 'pt') {
    return error instanceof AppsScriptError ? error.message : 'Algo deu errado. Tente novamente.';
  }
  return (error instanceof AppsScriptError && dictionary.errors[error.code]) || dictionary.genericError;
}

export function isAppsScriptConfigured(): boolean {
  return Boolean(config.appsScriptUrl);
}

// ---------------------------------------------------------------------------
// Requisição base
// ---------------------------------------------------------------------------

type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string; retryable?: boolean } };

interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 30_000;
const CHUNK_TIMEOUT_MS = 120_000; // pedaços de ~5,6 MB em conexões móveis lentas

async function request<T>(
  method: 'GET' | 'POST',
  payload: Record<string, unknown>,
  { signal, timeoutMs = DEFAULT_TIMEOUT_MS }: RequestOptions = {},
): Promise<T> {
  if (!config.appsScriptUrl) {
    throw new AppsScriptError(
      'NOT_CONFIGURED',
      'O site ainda não foi conectado ao Google Apps Script (VITE_GOOGLE_APPS_SCRIPT_URL vazio).',
    );
  }

  const url = new URL(config.appsScriptUrl);
  const init: RequestInit = { method, redirect: 'follow', cache: 'no-store' };

  if (method === 'GET') {
    for (const [key, value] of Object.entries(payload)) {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
    }
  } else {
    init.headers = { 'Content-Type': 'text/plain;charset=utf-8' };
    init.body = JSON.stringify(payload);
  }

  // Timeout + cancelamento externo combinados num único AbortController.
  const controller = new AbortController();
  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const abortFromCaller = () => controller.abort();
  signal?.addEventListener('abort', abortFromCaller, { once: true });

  let text: string;
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    if (!response.ok) {
      throw new AppsScriptError(
        `HTTP_${response.status}`,
        `O servidor respondeu com erro (HTTP ${response.status}).`,
        response.status >= 500 || response.status === 429,
      );
    }
    text = await response.text();
  } catch (error) {
    if (signal?.aborted) throw new DOMException('Operação cancelada', 'AbortError');
    if (error instanceof AppsScriptError) throw error;
    if (timedOut) {
      throw new AppsScriptError('TIMEOUT', 'O servidor demorou demais para responder. Verifique sua conexão.', true);
    }
    if (import.meta.env.DEV) {
      console.error(
        '[Apps Script] Falha de rede/CORS. Confira se a URL termina em /exec e se a implantação está com ' +
          '"Quem pode acessar: Qualquer pessoa". Sem isso o Google redireciona para o login e o navegador bloqueia a resposta.',
        error,
      );
    }
    throw new AppsScriptError('NETWORK', 'Não foi possível conectar ao servidor. Verifique sua internet.', true);
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', abortFromCaller);
  }

  let parsed: ApiResponse<T>;
  try {
    parsed = JSON.parse(text) as ApiResponse<T>;
  } catch {
    throw new AppsScriptError(
      'INVALID_RESPONSE',
      'Resposta inesperada do Google Apps Script. Verifique a URL /exec e a configuração da implantação.',
    );
  }

  if (!parsed.ok) {
    throw new AppsScriptError(parsed.error.code, parsed.error.message, Boolean(parsed.error.retryable));
  }
  return parsed.data;
}

// ---------------------------------------------------------------------------
// Visualização (URLs públicas do Google Drive)
// ---------------------------------------------------------------------------

type RawMedia = Omit<Media, 'url' | 'thumbnailUrl' | 'fallbackThumbnailUrl' | 'downloadUrl'>;

const driveThumbnail = (id: string, width: number) =>
  `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${width}`;
const googleImage = (id: string, width: number) =>
  `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w${width}`;

/** Miniatura com largura específica (para `srcSet`). */
export function getThumbnailUrl(media: Pick<Media, 'id' | 'mediaType'>, width: number): string {
  return media.mediaType === 'VIDEO' ? driveThumbnail(media.id, width) : googleImage(media.id, width);
}

function withViewUrls(raw: RawMedia): Media {
  const isVideo = raw.mediaType === 'VIDEO';
  return {
    ...raw,
    url: isVideo
      ? `https://drive.google.com/file/d/${encodeURIComponent(raw.id)}/preview`
      : googleImage(raw.id, 2048),
    thumbnailUrl: getThumbnailUrl(raw, 640),
    fallbackThumbnailUrl: isVideo ? '' : driveThumbnail(raw.id, 640),
    downloadUrl: `https://drive.google.com/uc?export=download&id=${encodeURIComponent(raw.id)}`,
  };
}

/** Alternativa para a imagem ampliada caso a URL principal falhe. */
export function getFallbackImageUrl(media: Media): string {
  return driveThumbnail(media.id, 2048);
}

// ---------------------------------------------------------------------------
// Galeria e diagnóstico
// ---------------------------------------------------------------------------

export async function fetchGalleryPage(
  options: { pageToken?: string | null; pageSize?: number; signal?: AbortSignal } = {},
): Promise<GalleryPage> {
  const data = await request<{ items: RawMedia[]; nextPageToken: string | null }>(
    'GET',
    { action: 'list', pageSize: options.pageSize ?? 24, pageToken: options.pageToken ?? undefined },
    { signal: options.signal },
  );
  return { items: data.items.map(withViewUrls), nextPageToken: data.nextPageToken };
}

export function fetchServerHealth(signal?: AbortSignal): Promise<ServerHealth> {
  return request<ServerHealth>('GET', { action: 'health' }, { signal });
}

// ---------------------------------------------------------------------------
// Upload em pedaços, com retomada após falhas de rede
// ---------------------------------------------------------------------------

type UploadStep =
  | { status: 'IN_PROGRESS'; nextOffset: number }
  | { status: 'COMPLETE'; media: RawMedia };

interface UploadOptions {
  mimeType: string;
  signal?: AbortSignal;
  /** Bytes confirmados pelo Google Drive até agora. */
  onProgress?: (uploadedBytes: number, totalBytes: number) => void;
  /** Avisado quando uma tentativa falha e o envio vai ser retomado. */
  onRetry?: (attempt: number, error: AppsScriptError) => void;
}

const MAX_RETRIES = 6;

export interface UploadedMedia {
  media: Media;
  /** Código que permite a quem enviou remover o arquivo. Fica só na memória do navegador. */
  deleteToken: string;
}

export async function uploadMediaFile(
  file: File,
  authorName: string,
  options: UploadOptions,
): Promise<UploadedMedia> {
  const { signal, onProgress, onRetry } = options;

  const session = await withRetry(
    () =>
      request<{ uploadId: string; fileName: string; chunkSizeBytes: number; deleteToken: string }>(
        'POST',
        { action: 'uploadStart', authorName, fileName: file.name, mimeType: options.mimeType, size: file.size },
        { signal },
      ),
    { signal, onRetry },
  );

  let offset = 0;
  let attempt = 0;
  let needsResync = false;
  onProgress?.(0, file.size);

  for (;;) {
    try {
      let step: UploadStep;
      if (needsResync) {
        // Após uma falha, pergunta ao servidor o que o Drive realmente recebeu.
        step = await request<UploadStep>('POST', { action: 'uploadStatus', uploadId: session.uploadId }, { signal });
        needsResync = false;
      } else {
        const chunk = file.slice(offset, offset + session.chunkSizeBytes);
        const data = await blobToBase64(chunk);
        step = await request<UploadStep>(
          'POST',
          { action: 'uploadChunk', uploadId: session.uploadId, offset, data },
          { signal, timeoutMs: CHUNK_TIMEOUT_MS },
        );
        attempt = 0;
      }

      if (step.status === 'COMPLETE') {
        onProgress?.(file.size, file.size);
        return { media: withViewUrls(step.media), deleteToken: session.deleteToken };
      }
      offset = step.nextOffset;
      onProgress?.(offset, file.size);
    } catch (error) {
      if (!(error instanceof AppsScriptError) || !error.retryable || attempt >= MAX_RETRIES) throw error;
      attempt += 1;
      onRetry?.(attempt, error);
      await waitBeforeRetry(attempt, signal);
      needsResync = true;
    }
  }
}

// ---------------------------------------------------------------------------
// Remoção de um arquivo pelo próprio convidado
// ---------------------------------------------------------------------------

/** Move o arquivo para a lixeira do Drive. O servidor só aceita com o código de quem enviou. */
export async function deleteMedia(fileId: string, deleteToken: string, signal?: AbortSignal): Promise<void> {
  await request<{ deleted: boolean }>('POST', { action: 'deleteMedia', fileId, deleteToken }, { signal });
}

async function withRetry<T>(
  operation: () => Promise<T>,
  { signal, onRetry }: { signal?: AbortSignal; onRetry?: UploadOptions['onRetry'] },
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (!(error instanceof AppsScriptError) || !error.retryable || attempt >= MAX_RETRIES) throw error;
      onRetry?.(attempt + 1, error);
      await waitBeforeRetry(attempt + 1, signal);
    }
  }
}

/** Backoff exponencial (1s, 2s, 4s, 8s, 15s…) e espera a conexão voltar se estiver offline. */
async function waitBeforeRetry(attempt: number, signal?: AbortSignal): Promise<void> {
  await sleep(Math.min(1000 * 2 ** (attempt - 1), 15_000), signal);
  if (!navigator.onLine) await waitForOnline(signal, 60_000);
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Operação cancelada', 'AbortError'));
    const timer = window.setTimeout(done, ms);
    function done() {
      signal?.removeEventListener('abort', cancel);
      resolve();
    }
    function cancel() {
      window.clearTimeout(timer);
      reject(new DOMException('Operação cancelada', 'AbortError'));
    }
    signal?.addEventListener('abort', cancel, { once: true });
  });
}

function waitForOnline(signal: AbortSignal | undefined, maxWaitMs: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      window.removeEventListener('online', finish);
      signal?.removeEventListener('abort', cancel);
      window.clearTimeout(timer);
    };
    const finish = () => {
      cleanup();
      resolve();
    };
    const cancel = () => {
      cleanup();
      reject(new DOMException('Operação cancelada', 'AbortError'));
    };
    const timer = window.setTimeout(finish, maxWaitMs);
    window.addEventListener('online', finish);
    signal?.addEventListener('abort', cancel, { once: true });
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      resolve(result.slice(result.indexOf(',') + 1));
    };
    reader.onerror = () =>
      reject(new AppsScriptError('READ_ERROR', 'Não foi possível ler o arquivo no seu aparelho.', false));
    reader.readAsDataURL(blob);
  });
}
