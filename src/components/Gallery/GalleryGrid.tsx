import type { Media } from '../../types/media';
import { GalleryItem } from './GalleryItem';
import styles from './Gallery.module.css';

interface GalleryGridProps {
  items: Media[];
  onOpen: (index: number) => void;
}

export function GalleryGrid({ items, onOpen }: GalleryGridProps) {
  return (
    <ul className={styles.grid}>
      {items.map((media, index) => (
        <GalleryItem key={media.id} media={media} onOpen={() => onOpen(index)} />
      ))}
    </ul>
  );
}

/** Esqueleto exibido enquanto a primeira página carrega. */
export function GallerySkeleton() {
  return (
    <ul className={styles.grid} aria-hidden="true">
      {Array.from({ length: 8 }, (_, index) => (
        <li key={index} className={styles.item}>
          <span className={`${styles.frame} ${styles.skeleton}`} />
          <span className={styles.skeletonLine} />
        </li>
      ))}
    </ul>
  );
}
