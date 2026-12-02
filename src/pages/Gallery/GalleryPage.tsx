import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { GalleryGrid, GallerySkeleton } from '../../components/Gallery/GalleryGrid';
import { MediaViewer } from '../../components/MediaViewer/MediaViewer';
import { PageHeading } from '../../components/PageHeading/PageHeading';
import { useGallery } from '../../hooks/useGallery';
import { useI18n } from '../../i18n';
import styles from './GalleryPage.module.css';

export function GalleryPage() {
  const { t } = useI18n();
  const g = t.gallery;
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
      <title>{t.meta.pageTitle(g.title)}</title>

      <PageHeading
        index="04"
        eyebrow={g.eyebrow}
        title={
          <>
            {g.heading.before}
            <em>{g.heading.accent}</em>
          </>
        }
        lead={g.lead}
      />

      <div className={styles.toolbar} data-animate="fade">
        <Link to="/upload" className="button">
          {g.sendPhotos} <span className="arrow" aria-hidden="true">→</span>
        </Link>
        <button
          type="button"
          className="button button--ghost"
          onClick={() => void reload()}
          disabled={status === 'loading'}
        >
          {g.refresh}
        </button>
      </div>

      <section aria-label={g.sectionAria} aria-busy={status === 'loading'}>
        {status === 'loading' && <GallerySkeleton />}

        {status === 'error' && (
          <div className={styles.state} role="alert">
            <p className={styles.stateTitle}>{g.loadError}</p>
            <p className={styles.stateText}>{error}</p>
            <button type="button" className="button button--ghost" onClick={() => void reload()}>
              {t.common.retry}
            </button>
          </div>
        )}

        {status === 'ready' && items.length === 0 && (
          <div className={styles.state}>
            <span className={styles.emptyFrame} aria-hidden="true" />
            <p className={styles.stateTitle}>{g.emptyTitle}</p>
            <p className={styles.stateText}>{g.emptyText}</p>
            <Link to="/upload" className="button">
              {g.emptyButton} <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        )}

        {status === 'ready' && items.length > 0 && (
          <>
            <GalleryGrid items={items} onOpen={setViewerIndex} />

            <div ref={sentinelRef} className={styles.more}>
              {loadingMore && <p className={styles.moreText}>{g.loadingMore}</p>}
              {loadMoreError && (
                <>
                  <p className={styles.moreText}>{loadMoreError}</p>
                  <button type="button" className="button button--ghost" onClick={() => void loadMore()}>
                    {t.common.retry}
                  </button>
                </>
              )}
              {hasMore && !loadingMore && !loadMoreError && (
                <button type="button" className="button button--ghost" onClick={() => void loadMore()}>
                  {g.loadMore}
                </button>
              )}
              {!hasMore && <p className={styles.moreText}>{g.end}</p>}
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
