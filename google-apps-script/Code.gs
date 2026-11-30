/**
 * Code.gs — ponto de entrada do Web App.
 *
 * Por que GET + POST "text/plain"?
 * Web Apps do Apps Script não respondem a requisições OPTIONS (preflight CORS).
 * Por isso o frontend só faz "requisições simples":
 *   - GET  ?action=health | list
 *   - POST com Content-Type text/plain e corpo JSON
 *     (uploadStart | uploadChunk | uploadStatus | deleteMedia)
 * O Google responde com um redirecionamento 302 para script.googleusercontent.com,
 * que devolve o JSON com Access-Control-Allow-Origin: *.
 *
 * Toda resposta segue o formato:
 *   { ok: true,  data: ... }
 *   { ok: false, error: { code, message, retryable } }
 */

function doGet(e) {
  return handleRequest_(function () {
    const params = (e && e.parameter) || {};
    const action = params.action || 'health';

    switch (action) {
      case 'health':
        return getHealth_();
      case 'list':
        return listMedia_({ pageSize: params.pageSize, pageToken: params.pageToken });
      default:
        throw new AppError('UNKNOWN_ACTION', 'Ação desconhecida: ' + action, false);
    }
  });
}

function doPost(e) {
  return handleRequest_(function () {
    const body = parseJsonBody_(e);

    switch (body.action) {
      case 'uploadStart':
        return startUpload_(body);
      case 'uploadChunk':
        return uploadChunk_(body);
      case 'uploadStatus':
        return getUploadStatus_(body);
      case 'deleteMedia':
        return deleteMedia_(body);
      default:
        throw new AppError('UNKNOWN_ACTION', 'Ação desconhecida: ' + body.action, false);
    }
  });
}

/** Informações públicas de diagnóstico e limites usados pelo frontend. */
function getHealth_() {
  const settings = getSettings_();
  let folderAccessible = false;

  if (settings.folderId) {
    try {
      DriveApp.getFolderById(settings.folderId).getName();
      folderAccessible = true;
    } catch (err) {
      console.error('Pasta inacessível: ' + err);
    }
  }

  return {
    status: folderAccessible ? 'ok' : 'misconfigured',
    folderConfigured: Boolean(settings.folderId),
    folderAccessible: folderAccessible,
    uploadsEnabled: settings.uploadsEnabled,
    maxFileSizeBytes: settings.maxFileSizeBytes,
    chunkSizeBytes: CHUNK_SIZE_BYTES,
    allowedMimeTypes: Object.keys(ALLOWED_MEDIA),
    serverTime: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Infraestrutura de resposta e erros
// ---------------------------------------------------------------------------

class AppError extends Error {
  /**
   * @param {string} code      código estável, usado pelo frontend
   * @param {string} message   mensagem amigável em português
   * @param {boolean} retryable se o cliente pode tentar novamente
   */
  constructor(code, message, retryable) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.retryable = Boolean(retryable);
  }
}

function handleRequest_(handler) {
  let payload;
  try {
    payload = { ok: true, data: handler() };
  } catch (err) {
    if (err instanceof AppError) {
      payload = {
        ok: false,
        error: { code: err.code, message: err.message, retryable: err.retryable },
      };
    } else {
      console.error(err && err.stack ? err.stack : err);
      payload = {
        ok: false,
        error: {
          code: 'INTERNAL',
          message: 'Erro inesperado no servidor. Tente novamente em instantes.',
          retryable: true,
        },
      };
    }
  }
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function parseJsonBody_(e) {
  if (!e || !e.postData || !e.postData.contents) {
    throw new AppError('BAD_REQUEST', 'Requisição vazia.', false);
  }
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    throw new AppError('BAD_REQUEST', 'O corpo da requisição não é um JSON válido.', false);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('BAD_REQUEST', 'Formato de requisição inválido.', false);
  }
  return body;
}
