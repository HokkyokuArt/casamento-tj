import type { ReactNode } from 'react';
import styles from './PageHeading.module.css';

interface PageHeadingProps {
  /** Número editorial da seção, ex.: "01" */
  index: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
}

/** Cabeçalho editorial das páginas internas (Nossa história, Galeria, Enviar, Presente). */
export function PageHeading({ index, eyebrow, title, lead }: PageHeadingProps) {
  return (
    <header className={styles.heading}>
      <p className={`eyebrow ${styles.eyebrow}`} data-animate="fade">
        <span className={styles.index}>{index}</span>
        <span className={styles.dash} aria-hidden="true" />
        {eyebrow}
      </p>
      <div className={styles.titleMask}>
        <h1 className={styles.title} data-animate="title">
          {title}
        </h1>
      </div>
      {lead && (
        <p className={styles.lead} data-animate="fade">
          {lead}
        </p>
      )}
    </header>
  );
}
