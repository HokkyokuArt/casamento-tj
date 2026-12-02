import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n';
import { EASE_EDITORIAL, gsap, prefersReducedMotion, useGSAP } from '../../animations/gsap';
import { deleteOwnUpload, useIsOwnUpload } from '../../hooks/useOwnUploads';
import { getErrorMessage, getFallbackImageUrl } from '../../services/googleAppsScript';
import type { Media } from '../../types/media';
import { formatUploadDate } from '../../utils/format';
import { ConfirmButton } from '../ConfirmButton/ConfirmButton';
import styles from './MediaViewer.module.css';

interface MediaViewerProps {
  items: Media[];
  index: number;
  hasMore: boolean;
  onNavigate: (index: number) => void;
  /** Carrega mais itens ao chegar no fim; resolve true se houver novos. */
  onRequestMore: () => Promise<boolean>;
  onClose: () => void;
  /** Chamado depois que quem enviou remove o arquivo. */
  onDeleted: (id: string) => void;
}

const SWIPE_THRESHOLD = 50;

export function MediaViewer({
  items,
  index,
  hasMore,
  onNavigate,
  onRequestMore,
  onClose,
  onDeleted,
}: MediaViewerProps) {
  const { t, locale } = useI18n();
  const v = t.gallery.viewer;
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const directionRef = useRef<1 | -1>(1);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const closingRef = useRef(false);

  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [fallbackId, setFallbackId] = useState<string | null>(null);
  const [fetchingMore, setFetchingMore] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<{ id: string; message: string } | null>(null);

  const media = items[index];
  const isVideo = media.mediaType === 'VIDEO';
  const isLoading = !isVideo && loadedId !== media.id;
  const canGoPrevious = index > 0;
  const canGoNext = index < items.length - 1 || hasMore;
  const isOwn = useIsOwnUpload(media.id);

  const handleDelete = async () => {
    const id = media.id;
    setDeletingId(id);
    setDeleteError(null);
    try {
      await deleteOwnUpload(id);
      directionRef.current = 1;
      onDeleted(id);
      closeButtonRef.current?.focus();
    } catch (error) {
      setDeleteError({ id, message: getErrorMessage(error) });
    } finally {
      setDeletingId(null);
    }
  };

  // ── Navegação ───────────────────────────────────────────────
  const goTo = async (direction: 1 | -1) => {
    directionRef.current = direction;
    const target = index + direction;
    if (target < 0) return;
    if (target < items.length) {
      onNavigate(target);
      return;
    }
    if (!hasMore || fetchingMore) return;
    setFetchingMore(true);
    const added = await onRequestMore();
    setFetchingMore(false);
    if (added) onNavigate(target);
  };

  const requestClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (prefersReducedMotion() || !rootRef.current) {
      onClose();
      return;
    }
    gsap.to(rootRef.current, { autoAlpha: 0, duration: 0.35, ease: 'power2.inOut', onComplete: onClose });
  };

  // Teclado, rolagem da página e foco (o visualizador funciona como um diálogo modal)
  const goToRef = useRef(goTo);
  const requestCloseRef = useRef(requestClose);
  useEffect(() => {
    goToRef.current = goTo;
    requestCloseRef.current = requestClose;
  });

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') requestCloseRef.current();
      else if (event.key === 'ArrowRight') void goToRef.current(1);
      else if (event.key === 'ArrowLeft') void goToRef.current(-1);
      else if (event.key === 'Tab') trapFocus(event, rootRef.current);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  // Pré-carrega as fotos vizinhas para a navegação ficar instantânea
  useEffect(() => {
    for (const neighbor of [items[index + 1], items[index - 1]]) {
      if (neighbor && neighbor.mediaType === 'IMAGE') {
        const image = new Image();
        image.referrerPolicy = 'no-referrer';
        image.src = neighbor.url;
      }
    }
  }, [index, items]);

  // ── Animações ───────────────────────────────────────────────
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline()
        .from(rootRef.current, { autoAlpha: 0, duration: 0.4, ease: 'power2.out' })
        .from('[data-viewer-chrome]', { autoAlpha: 0, y: 10, duration: 0.6, stagger: 0.05 }, 0.15);
    },
    { scope: rootRef },
  );

  useGSAP(
    () => {
      if (prefersReducedMotion() || !stageRef.current) return;
      gsap.fromTo(
        stageRef.current,
        { autoAlpha: 0, x: directionRef.current * 36, scale: 0.985 },
        { autoAlpha: 1, x: 0, scale: 1, duration: 0.7, ease: EASE_EDITORIAL },
      );
    },
    { dependencies: [media.id], scope: rootRef },
  );

  // ── Gestos ──────────────────────────────────────────────────
  const onTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) * 1.2) {
      void goTo(dx < 0 ? 1 : -1);
    } else if (dy > SWIPE_THRESHOLD * 2 && Math.abs(dy) > Math.abs(dx) * 1.5 && !isVideo) {
      requestClose(); // deslizar para baixo fecha
    }
  };

  const imageSource = fallbackId === media.id ? getFallbackImageUrl(media) : media.url;
  const aspect = media.width && media.height ? media.width / media.height : 16 / 9;

  return (
    <div
      ref={rootRef}
      className={styles.viewer}
      role="dialog"
      aria-modal="true"
      aria-label={v.dialog(isVideo, media.authorName)}
    >
      <div className={styles.topBar} data-viewer-chrome>
        <p className={styles.counter} aria-live="polite">
          <span className={styles.counterCurrent}>{String(index + 1).padStart(2, '0')}</span>
          <span className={styles.counterTotal}>
            {' '}
            / {String(items.length).padStart(2, '0')}
            {hasMore ? '+' : ''}
          </span>
        </p>
        <button ref={closeButtonRef} type="button" className={styles.close} onClick={requestClose}>
          {t.common.close}
          <span className={styles.closeIcon} aria-hidden="true" />
        </button>
      </div>

      <div className={styles.stageArea} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div ref={stageRef} className={styles.stage} key={media.id}>
          {isVideo ? (
            <div
              className={styles.videoFrame}
              style={{ aspectRatio: String(aspect), maxWidth: `min(100%, calc((100svh - 13rem) * ${aspect}))` }}
            >
              <iframe
                src={media.url}
                title={v.videoTitle(media.authorName)}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <img
              className={styles.image}
              src={imageSource}
              alt={v.photoAlt(media.authorName)}
              referrerPolicy="no-referrer"
              data-loaded={!isLoading}
              onLoad={() => setLoadedId(media.id)}
              onError={() => {
                if (fallbackId !== media.id) setFallbackId(media.id);
                else setLoadedId(media.id);
              }}
            />
          )}
          {isLoading && <span className={styles.spinner} aria-label={v.loading} />}
        </div>

        <button
          type="button"
          className={`${styles.navButton} ${styles.navPrevious}`}
          onClick={() => void goTo(-1)}
          disabled={!canGoPrevious}
          aria-label={v.previous}
          data-viewer-chrome
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          className={`${styles.navButton} ${styles.navNext}`}
          onClick={() => void goTo(1)}
          disabled={!canGoNext || fetchingMore}
          aria-label={v.next}
          data-viewer-chrome
        >
          <span aria-hidden="true">{fetchingMore ? '…' : '→'}</span>
        </button>
      </div>

      <div className={styles.bottomBar} data-viewer-chrome>
        <p className={styles.meta}>
          <span className={styles.metaBy}>{v.by}</span> <span className={styles.metaAuthor}>{media.authorName}</span>
          <span className={styles.metaDate}>{formatUploadDate(media.createdAt, locale)}</span>
        </p>
        <div className={styles.actions}>
          {isOwn && (
            <ConfirmButton
              key={media.id}
              tone="dark"
              label={t.common.remove}
              confirmLabel={v.removeConfirm}
              busyLabel={t.common.removing}
              busy={deletingId === media.id}
              onConfirm={() => void handleDelete()}
              ariaLabel={v.removeAria(isVideo)}
            />
          )}
          <a className={styles.download} href={media.downloadUrl} target="_blank" rel="noopener noreferrer">
            {v.download}
          </a>
        </div>
        {deleteError?.id === media.id && (
          <p className={styles.actionError} role="alert">
            {deleteError.message}
          </p>
        )}
      </div>
    </div>
  );
}

function trapFocus(event: KeyboardEvent, container: HTMLElement | null) {
  if (!container) return;
  const focusable = Array.from(
    container.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], iframe, [tabindex]:not([tabindex="-1"])'),
  );
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
