import { useCallback, useEffect, useRef, useState } from 'react';
import { config } from '../config';
import { getErrorMessage, isAbortError, uploadMediaFile } from '../services/googleAppsScript';
import { deleteOwnUpload, rememberOwnUpload } from './useOwnUploads';
import { canPreviewInBrowser, getMediaKind, resolveMimeType, validateFile } from '../utils/files';

export type UploadItemStatus = 'ready' | 'invalid' | 'uploading' | 'done' | 'error' | 'removed';

export interface UploadItem {
  id: string;
  file: File;
  mimeType: string | null;
  kind: 'IMAGE' | 'VIDEO';
  previewUrl: string | null;
  status: UploadItemStatus;
  error: string | null;
  uploadedBytes: number;
  reconnecting: boolean;
  /** ID do arquivo no Drive, depois de enviado. */
  mediaId: string | null;
  /** Remoção do arquivo enviado em andamento. */
  removing: boolean;
}

export type UploadPhase = 'selecting' | 'uploading' | 'finished';

let nextId = 0;

function createItem(file: File): UploadItem {
  const mimeType = resolveMimeType(file);
  const error = validateFile(file, mimeType);
  const kind = mimeType ? getMediaKind(mimeType) : 'IMAGE';
  const canPreview = !error && mimeType !== null && canPreviewInBrowser(mimeType);
  let previewUrl: string | null = null;
  if (canPreview) {
    previewUrl = URL.createObjectURL(file);
    // "#t=0.1" faz o Safari/iOS mostrar o primeiro quadro do vídeo como capa
    if (kind === 'VIDEO') previewUrl += '#t=0.1';
  }

  return {
    id: `file-${++nextId}`,
    file,
    mimeType,
    kind,
    previewUrl,
    status: error ? 'invalid' : 'ready',
    error,
    uploadedBytes: 0,
    reconnecting: false,
    mediaId: null,
    removing: false,
  };
}

function revokePreview(item: UploadItem) {
  if (item.previewUrl) URL.revokeObjectURL(item.previewUrl.replace('#t=0.1', ''));
}

/** Fila de envio: seleção, validação, envio sequencial e novas tentativas. */
export function useUploadQueue() {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [phase, setPhase] = useState<UploadPhase>('selecting');
  const itemsRef = useRef(items);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Libera as pré-visualizações e cancela envios ao sair da página
  useEffect(
    () => () => {
      controllerRef.current?.abort();
      itemsRef.current.forEach(revokePreview);
    },
    [],
  );

  const updateItem = useCallback((id: string, patch: Partial<UploadItem>) => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  /** Adiciona arquivos respeitando o limite; retorna quantos ficaram de fora. */
  const addFiles = useCallback((files: FileList | File[]): number => {
    const current = itemsRef.current;
    const known = new Set(current.map(({ file }) => `${file.name}:${file.size}:${file.lastModified}`));
    let validCount = current.filter((item) => item.status !== 'invalid').length;
    let skipped = 0;
    const added: UploadItem[] = [];

    for (const file of Array.from(files)) {
      const key = `${file.name}:${file.size}:${file.lastModified}`;
      if (known.has(key)) continue;
      known.add(key);

      const item = createItem(file);
      if (item.status !== 'invalid') {
        if (validCount >= config.maxFilesPerUpload) {
          revokePreview(item);
          skipped++;
          continue;
        }
        validCount++;
      }
      added.push(item);
    }

    const next = [...current, ...added];
    itemsRef.current = next;
    setItems(next);
    return skipped;
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((current) => {
      const target = current.find((item) => item.id === id);
      if (target) revokePreview(target);
      return current.filter((item) => item.id !== id);
    });
  }, []);

  /** Envia, em sequência, os itens prontos (ou com erro, numa nova tentativa). */
  const start = useCallback(
    async (authorName: string) => {
      const queue = itemsRef.current.filter((item) => item.status === 'ready' || item.status === 'error');
      if (!queue.length) return;

      const controller = new AbortController();
      controllerRef.current = controller;
      setPhase('uploading');

      for (const item of queue) {
        if (controller.signal.aborted) break;
        updateItem(item.id, { status: 'uploading', error: null, uploadedBytes: 0, reconnecting: false });

        try {
          const { media, deleteToken } = await uploadMediaFile(item.file, authorName, {
            mimeType: item.mimeType!,
            signal: controller.signal,
            onProgress: (uploadedBytes) => updateItem(item.id, { uploadedBytes, reconnecting: false }),
            onRetry: () => updateItem(item.id, { reconnecting: true }),
          });
          rememberOwnUpload(media.id, deleteToken);
          updateItem(item.id, {
            status: 'done',
            mediaId: media.id,
            uploadedBytes: item.file.size,
            reconnecting: false,
          });
        } catch (error) {
          if (isAbortError(error)) {
            updateItem(item.id, { status: 'ready', uploadedBytes: 0, reconnecting: false });
            break;
          }
          updateItem(item.id, { status: 'error', error: getErrorMessage(error), reconnecting: false });
        }
      }

      controllerRef.current = null;
      setPhase(controller.signal.aborted ? 'selecting' : 'finished');
    },
    [updateItem],
  );

  /** Desfaz um envio concluído (o arquivo sai da galeria). */
  const removeUploaded = useCallback(
    async (id: string) => {
      const item = itemsRef.current.find((current) => current.id === id);
      if (!item?.mediaId || item.removing) return;
      updateItem(id, { removing: true, error: null });
      try {
        await deleteOwnUpload(item.mediaId);
        updateItem(id, { status: 'removed', removing: false });
      } catch (error) {
        updateItem(id, { removing: false, error: getErrorMessage(error) });
      }
    },
    [updateItem],
  );

  const cancel = useCallback(() => controllerRef.current?.abort(), []);

  const reset = useCallback(() => {
    itemsRef.current.forEach(revokePreview);
    itemsRef.current = [];
    setItems([]);
    setPhase('selecting');
  }, []);

  return { items, phase, addFiles, removeItem, removeUploaded, start, cancel, reset };
}
