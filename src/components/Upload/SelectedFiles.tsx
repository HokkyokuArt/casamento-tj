import type { UploadItem } from '../../hooks/useUploadQueue';
import { useI18n } from '../../i18n';
import { ConfirmButton } from '../ConfirmButton/ConfirmButton';
import { formatBytes } from '../../utils/format';
import styles from './Upload.module.css';

interface SelectedFilesProps {
  items: UploadItem[];
  canRemove: boolean;
  onRemove: (id: string) => void;
  /** Permite desfazer envios já concluídos. */
  canRemoveUploaded: boolean;
  onRemoveUploaded: (id: string) => void;
}


export function SelectedFiles({
  items,
  canRemove,
  onRemove,
  canRemoveUploaded,
  onRemoveUploaded,
}: SelectedFilesProps) {
  const { t } = useI18n();
  const u = t.upload;
  if (!items.length) return null;

  return (
    <ul className={styles.files} aria-label={u.filesAria}>
      {items.map((item) => {
        const percent = Math.round((item.uploadedBytes / item.file.size) * 100);
        return (
          <li key={item.id} className={styles.file} data-status={item.status}>
            <div className={styles.preview}>
              {item.previewUrl && item.kind === 'IMAGE' && <img src={item.previewUrl} alt="" />}
              {item.previewUrl && item.kind === 'VIDEO' && (
                <video src={item.previewUrl} muted playsInline preload="metadata" />
              )}
              {!item.previewUrl && (
                <span className={styles.previewFallback}>
                  {item.file.name.split('.').pop()?.toUpperCase() || u.fileFallback}
                </span>
              )}
              {item.kind === 'VIDEO' && <span className={styles.previewKind}>{u.video}</span>}

              {item.status === 'uploading' && (
                <span className={styles.previewOverlay}>
                  <span className={styles.previewPercent}>{percent}%</span>
                </span>
              )}
              {item.status === 'done' && (
                <span className={`${styles.previewOverlay} ${styles.previewDone}`} aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
              )}
            </div>

            <div className={styles.fileInfo}>
              <p className={styles.fileName} title={item.file.name}>
                {item.file.name}
              </p>
              <p className={styles.fileMeta}>
                {formatBytes(item.file.size)} · <span className={styles.fileStatus}>{u.status[item.status]}</span>
              </p>
              {item.reconnecting && <p className={styles.fileWarning}>{u.reconnecting}</p>}
              {item.error && <p className={styles.fileError}>{item.error}</p>}
              {item.status === 'uploading' && (
                <span className={styles.fileBar} aria-hidden="true">
                  <span style={{ transform: `scaleX(${item.uploadedBytes / item.file.size})` }} />
                </span>
              )}
              {canRemoveUploaded && item.status === 'done' && item.mediaId && (
                <div className={styles.fileActions}>
                  <ConfirmButton
                    label={t.common.remove}
                    confirmLabel={u.confirmRemove}
                    busyLabel={t.common.removing}
                    busy={item.removing}
                    onConfirm={() => onRemoveUploaded(item.id)}
                    ariaLabel={u.removeFromGallery(item.file.name)}
                  />
                </div>
              )}
            </div>

            {canRemove && item.status !== 'done' && (
              <button
                type="button"
                className={styles.remove}
                onClick={() => onRemove(item.id)}
                aria-label={u.removeFile(item.file.name)}
              >
                <span aria-hidden="true">×</span>
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
