import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchGalleryPage, getErrorMessage, isAbortError } from '../services/googleAppsScript';
import type { Media } from '../types/media';

const PAGE_SIZE = 24;

type Status = 'loading' | 'ready' | 'error';

/** Estado da galeria com carregamento incremental (páginas da Drive API). */
export function useGallery() {
  const [items, setItems] = useState<Media[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const controllerRef = useRef<AbortController | null>(null);
  const loadingMoreRef = useRef(false);

  const loadFirstPage = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setStatus('loading');
    setError(null);
    setLoadMoreError(null);
    try {
      const page = await fetchGalleryPage({ pageSize: PAGE_SIZE, signal: controller.signal });
      setItems(page.items);
      setNextPageToken(page.nextPageToken);
      setStatus('ready');
    } catch (err) {
      if (isAbortError(err)) return;
      setError(getErrorMessage(err));
      setStatus('error');
    }
  }, []);

  /** Carrega a próxima página. Resolve `true` se novos itens foram adicionados. */
  const loadMore = useCallback(async (): Promise<boolean> => {
    if (!nextPageToken || loadingMoreRef.current) return false;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    setLoadMoreError(null);

    try {
      const page = await fetchGalleryPage({
        pageSize: PAGE_SIZE,
        pageToken: nextPageToken,
        signal: controllerRef.current?.signal,
      });
      let added = 0;
      setItems((current) => {
        // Novos envios deslocam a paginação; evita itens repetidos.
        const known = new Set(current.map((item) => item.id));
        const fresh = page.items.filter((item) => !known.has(item.id));
        added = fresh.length;
        return [...current, ...fresh];
      });
      setNextPageToken(page.nextPageToken);
      return added > 0;
    } catch (err) {
      if (!isAbortError(err)) setLoadMoreError(getErrorMessage(err));
      return false;
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [nextPageToken]);

  /** Tira um item da lista local (ex.: depois que quem enviou o removeu). */
  const removeItem = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    // Busca inicial: o setState acontece depois do await (assíncrono).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadFirstPage();
    return () => controllerRef.current?.abort();
  }, [loadFirstPage]);

  return {
    items,
    status,
    error,
    hasMore: Boolean(nextPageToken),
    loadingMore,
    loadMoreError,
    loadMore,
    removeItem,
    reload: loadFirstPage,
  };
}
