import { useState } from 'react';
import { useI18n } from '../../i18n';
import { gsap, prefersReducedMotion } from '../../animations/gsap';
import { getThumbnailUrl } from '../../services/googleAppsScript';
import type { Media } from '../../types/media';
import { formatDuration } from '../../utils/format';
import styles from './Gallery.module.css';

interface GalleryItemProps {
  media: Media;
  onOpen: () => void;
}

function revealImage(image: HTMLImageElement) {
  if (prefersReducedMotion()) {
    gsap.set(image, { autoAlpha: 1 });
    return;
  }
  // Só opacidade: o "zoom" do hover fica com o CSS, sem disputar o transform.
  gsap.fromTo(image, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1, ease: 'power2.out' });
}

export function GalleryItem({ media, onOpen }: GalleryItemProps) {
  const { t } = useI18n();
  // 0 = miniatura principal, 1 = alternativa, 2 = sem imagem (placeholder)
  const [sourceIndex, setSourceIndex] = useState(0);
  const sources = [media.thumbnailUrl, media.fallbackThumbnailUrl].filter(Boolean);
  const source = sources[sourceIndex];

  const isVideo = media.mediaType === 'VIDEO';
  const isLandscape = Boolean(media.width && media.height && media.width > media.height * 1.15);

  return (
    <li className={styles.item} data-landscape={isLandscape}>
      <button
        type="button"
        className={styles.tile}
        onClick={onOpen}
        aria-label={t.gallery.item.open(isVideo, media.authorName)}
      >
        <span className={styles.frame}>
          {source ? (
            <img
              key={source}
              className={styles.image}
              src={source}
              srcSet={
                sourceIndex === 0
                  ? `${getThumbnailUrl(media, 400)} 400w, ${getThumbnailUrl(media, 640)} 640w, ${getThumbnailUrl(media, 960)} 960w`
                  : undefined
              }
              sizes={isLandscape ? '(min-width: 72rem) 50vw, 100vw' : '(min-width: 72rem) 25vw, (min-width: 48rem) 33vw, 50vw'}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={(event) => revealImage(event.currentTarget)}
              onError={() => setSourceIndex((index) => index + 1)}
            />
          ) : (
            <span className={styles.placeholder}>{isVideo ? t.gallery.item.processing : t.gallery.item.noPreview}</span>
          )}

          {isVideo && (
            <span className={styles.videoBadge}>
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M3 1.8v8.4L10 6z" fill="currentColor" />
              </svg>
              {media.durationMs ? formatDuration(media.durationMs) : t.gallery.item.video}
            </span>
          )}
        </span>

        <span className={styles.caption}>
          <span className={styles.author}>
            <span className={styles.by}>{t.gallery.item.by}</span>
            {media.authorName}
          </span>
        </span>
      </button>
    </li>
  );
}
