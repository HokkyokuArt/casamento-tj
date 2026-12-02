import { useRef } from 'react';
import { useI18n } from '../../i18n';
import { gsap, prefersReducedMotion, useGSAP } from '../../animations/gsap';
import type { UploadItem } from '../../hooks/useUploadQueue';
import styles from './Upload.module.css';

interface UploadProgressProps {
  items: UploadItem[];
  onCancel: () => void;
}

/** Progresso geral do envio (em bytes confirmados pelo Drive). */
export function UploadProgress({ items, onCancel }: UploadProgressProps) {
  const { t } = useI18n();
  const barRef = useRef<HTMLSpanElement>(null);

  const queued = items.filter((item) => item.status !== 'invalid');
  const totalBytes = queued.reduce((sum, item) => sum + item.file.size, 0);
  const sentBytes = queued.reduce((sum, item) => sum + item.uploadedBytes, 0);
  const progress = totalBytes ? sentBytes / totalBytes : 0;
  const doneCount = queued.filter((item) => item.status === 'done').length;
  const currentIndex = Math.min(doneCount + 1, queued.length);
  const reconnecting = items.some((item) => item.reconnecting);

  // A barra desliza suavemente até o novo valor a cada pedaço confirmado
  useGSAP(
    () => {
      gsap.to(barRef.current, {
        scaleX: progress,
        duration: prefersReducedMotion() ? 0 : 0.8,
        ease: 'power2.out',
        overwrite: true,
      });
    },
    { dependencies: [progress] },
  );

  return (
    <div className={styles.progress} role="status" aria-live="polite">
      <div className={styles.progressHeader}>
        <p className={styles.progressTitle}>
          {t.upload.progress.sending(currentIndex, queued.length)}
        </p>
        <p className={styles.progressPercent}>{Math.round(progress * 100)}%</p>
      </div>
      <span className={styles.progressTrack} aria-hidden="true">
        <span ref={barRef} className={styles.progressBar} />
      </span>
      <p className={styles.progressHint}>
        {reconnecting
          ? t.upload.progress.reconnecting
          : t.upload.progress.keepOpen}
      </p>
      <button type="button" className={styles.cancel} onClick={onCancel}>
        {t.upload.progress.cancel}
      </button>
    </div>
  );
}
