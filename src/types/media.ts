export type MediaType = 'IMAGE' | 'VIDEO';

/** Mídia exibida na galeria (dados do Apps Script + URLs de visualização). */
export interface Media {
  id: string;
  authorName: string;
  fileName: string;
  mimeType: string;
  mediaType: MediaType;
  size: number;
  createdAt: string;
  width: number | null;
  height: number | null;
  durationMs: number | null;
  /** Imagem em alta resolução ou URL do player de vídeo (iframe). */
  url: string;
  thumbnailUrl: string;
  /** Alternativa caso a miniatura principal falhe. */
  fallbackThumbnailUrl: string;
  downloadUrl: string;
}

export interface GalleryPage {
  items: Media[];
  nextPageToken: string | null;
}

export interface ServerHealth {
  status: 'ok' | 'misconfigured';
  folderConfigured: boolean;
  folderAccessible: boolean;
  uploadsEnabled: boolean;
  maxFileSizeBytes: number;
  chunkSizeBytes: number;
  allowedMimeTypes: string[];
  serverTime: string;
}
