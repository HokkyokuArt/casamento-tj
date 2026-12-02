import { Link } from 'react-router-dom';
import { useI18n } from '../../../i18n';
import styles from './Explore.module.css';

const ENTRIES = [
  { to: '/nossa-historia', key: 'story' },
  { to: '/o-grande-dia', key: 'day' },
  { to: '/transmissao', key: 'stream' },
  { to: '/galeria', key: 'gallery' },
  { to: '/upload', key: 'upload' },
  { to: '/pix', key: 'pix' },
] as const;

export function Explore() {
  const { t } = useI18n();
  return (
    <section className={styles.section} aria-labelledby="explore-title">
      <span className={styles.watermark} aria-hidden="true">
        &amp;
      </span>
      <div className={`container ${styles.inner}`}>
        <div className={styles.header}>
          <p className="eyebrow" data-reveal>
            {t.explore.eyebrow}
          </p>
          <h2 id="explore-title" className={styles.title} data-reveal>
            {t.explore.title.before}
            <em>{t.explore.title.accent}</em>
          </h2>
        </div>

        <ol className={styles.list}>
          {ENTRIES.map((entry, index) => (
            <li key={entry.to} data-reveal>
              <Link to={entry.to} className={styles.entry}>
                <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
                <span className={styles.entryTitle}>{entry.key === 'upload' ? t.explore.uploadTitle : t.nav[entry.key]}</span>
                <span className={styles.description}>{t.explore.entries[entry.key]}</span>
                <span className={styles.arrow} aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
