import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { GalleryGrid, GallerySkeleton } from '../../components/Gallery/GalleryGrid';
import { MediaViewer } from '../../components/MediaViewer/MediaViewer';
import { PageHeading } from '../../components/PageHeading/PageHeading';
import { useGallery } from '../../hooks/useGallery';
import styles from './GalleryPage.module.css';

export function GalleryPage() {
  const scope = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const { items, status, error, hasMore, loadingMore, loadMoreError, loadMore, removeItem, reload } = useGallery();
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  usePageAnimations(scope);

  // Carregamento incremental automático ao chegar perto do fim da grade
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loadMoreError) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) void loadMore();
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadMore, loadMoreError, items.length]);

  return (
    <div ref={scope} className="container">
      <title>Galeria · Tiemi & Jean</title>

      <PageHeading
        index="01"
        eyebrow="Galeria"
        title={
          <>
            Momentos <em>compartilhados</em>
          </>
        }
        lead="Fotos e vídeos do nosso casamento, registrados por quem esteve com a gente. Toque em uma imagem para ampliar."
      />

      <div className={styles.toolbar} data-animate="fade">
        <Link to="/upload" className="button">
          Enviar fotos <span className="arrow" aria-hidden="true">→</span>
        </Link>
        <button
          type="button"
          className="button button--ghost"
          onClick={() => void reload()}
          disabled={status === 'loading'}
        >
          Atualizar
        </button>
      </div>

      <section aria-label="Fotos e vídeos" aria-busy={status === 'loading'}>
        {status === 'loading' && <GallerySkeleton />}

        {status === 'error' && (
          <div className={styles.state} role="alert">
            <p className={styles.stateTitle}>Não foi possível carregar a galeria.</p>
            <p className={styles.stateText}>{error}</p>
            <button type="button" className="button button--ghost" onClick={() => void reload()}>
              Tentar novamente
            </button>
          </div>
        )}

        {status === 'ready' && items.length === 0 && (
          <div className={styles.state}>
            <span className={styles.emptyFrame} aria-hidden="true" />
            <p className={styles.stateTitle}>A galeria ainda está em branco.</p>
            <p className={styles.stateText}>Que tal ser a primeira pessoa a compartilhar um momento?</p>
            <Link to="/upload" className="button">
              Enviar a primeira foto <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        )}

        {status === 'ready' && items.length > 0 && (
          <>
            <GalleryGrid items={items} onOpen={setViewerIndex} />

            <div ref={sentinelRef} className={styles.more}>
              {loadingMore && <p className={styles.moreText}>Carregando mais momentos…</p>}
              {loadMoreError && (
                <>
                  <p className={styles.moreText}>{loadMoreError}</p>
                  <button type="button" className="button button--ghost" onClick={() => void loadMore()}>
                    Tentar novamente
                  </button>
                </>
              )}
              {hasMore && !loadingMore && !loadMoreError && (
                <button type="button" className="button button--ghost" onClick={() => void loadMore()}>
                  Carregar mais
                </button>
              )}
              {!hasMore && <p className={styles.moreText}>Você chegou ao fim — por enquanto.</p>}
            </div>
          </>
        )}
      </section>

      {viewerIndex !== null && items[viewerIndex] && (
        <MediaViewer
          items={items}
          index={viewerIndex}
          hasMore={hasMore}
          onNavigate={setViewerIndex}
          onRequestMore={loadMore}
          onClose={() => setViewerIndex(null)}
          onDeleted={(id) => {
            // Mantém o visualizador aberto na foto seguinte (ou anterior, se era a última)
            const remaining = items.length - 1;
            removeItem(id);
            setViewerIndex(remaining === 0 ? null : Math.min(viewerIndex, remaining - 1));
          }}
        />
      )}
    </div>
  );
}
