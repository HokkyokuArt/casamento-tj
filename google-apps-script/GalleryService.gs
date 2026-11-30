/**
 * GalleryService.gs — listagem pública das mídias.
 *
 * A listagem é paginada (paginação nativa da Drive API) e fica em cache
 * por 60 s para aguentar muitos convidados abrindo a galeria ao mesmo tempo.
 * Cada novo envio concluído invalida o cache.
 *
 * Para remover uma foto da galeria: mova o arquivo para a lixeira no Drive.
 * Convidados também podem remover os próprios envios (deleteMedia_, em UploadService.gs).
 */

const GALLERY_VERSION_KEY = 'gallery_version';

function listMedia_(params) {
  const settings = requireSettings_();

  const requestedSize = parseInt(params.pageSize, 10);
  const pageSize = Math.min(
    Math.max(Number.isFinite(requestedSize) ? requestedSize : GALLERY_DEFAULT_PAGE_SIZE, 1),
    GALLERY_MAX_PAGE_SIZE,
  );
  const pageToken =
    typeof params.pageToken === 'string' && params.pageToken.length < 2000 ? params.pageToken : '';

  const cache = CacheService.getScriptCache();
  const version = cache.get(GALLERY_VERSION_KEY) || '0';
  const cacheKey = 'gallery_' + version + '_' + pageSize + '_' + (pageToken ? hash_(pageToken) : 'first');

  const cached = cache.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const result = listFolderMedia_(settings.folderId, pageSize, pageToken);
  const data = {
    items: (result.files || []).map(toMedia_),
    nextPageToken: result.nextPageToken || null,
  };

  try {
    cache.put(cacheKey, JSON.stringify(data), GALLERY_CACHE_SECONDS);
  } catch (err) {
    console.warn('Não foi possível guardar a galeria em cache: ' + err);
  }
  return data;
}

function invalidateGalleryCache_() {
  CacheService.getScriptCache().put(GALLERY_VERSION_KEY, String(Date.now()), 6 * 60 * 60);
}

/** Converte um arquivo da Drive API no formato Media usado pelo frontend. */
function toMedia_(file) {
  const props = file.properties || {};
  const mediaType = String(file.mimeType).indexOf('video/') === 0 ? 'VIDEO' : 'IMAGE';

  let width = null;
  let height = null;
  let durationMs = null;

  if (file.imageMediaMetadata) {
    width = file.imageMediaMetadata.width || null;
    height = file.imageMediaMetadata.height || null;
    // Fotos de celular costumam vir "deitadas" com rotação no EXIF.
    if (file.imageMediaMetadata.rotation % 2 === 1) {
      const swap = width;
      width = height;
      height = swap;
    }
  } else if (file.videoMediaMetadata) {
    width = file.videoMediaMetadata.width || null;
    height = file.videoMediaMetadata.height || null;
    durationMs = Number(file.videoMediaMetadata.durationMillis) || null;
  }

  return {
    id: file.id,
    authorName: props.author || authorFromDescription_(file.description) || DEFAULT_AUTHOR_NAME,
    fileName: file.name,
    mimeType: file.mimeType,
    mediaType: mediaType,
    size: Number(file.size) || 0,
    createdAt: props.uploadedAt || file.createdTime,
    width: width,
    height: height,
    durationMs: durationMs,
  };
}

function authorFromDescription_(description) {
  const match = /^Enviado por (.+) pelo site do casamento\.$/.exec(description || '');
  return match ? match[1] : null;
}

function hash_(text) {
  return Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, text, Utilities.Charset.UTF_8),
  );
}
