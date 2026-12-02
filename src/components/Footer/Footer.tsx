import { Link } from 'react-router-dom';
import { config } from '../../config';
import { useI18n } from '../../i18n';
import { formatDottedDate } from '../../utils/format';
import styles from './Footer.module.css';

export function Footer() {
  const { t, locale } = useI18n();
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p className={styles.signature}>
          <span className="names-accent">Tiemi</span> <span className={styles.amp}>&amp;</span>{' '}
          <span className="names-accent">Jean</span>
        </p>
        <p className={styles.date}>{formatDottedDate(config.weddingDate, locale)}</p>

        <ul className={styles.links}>
          <li>
            <Link to="/nossa-historia">{t.nav.story}</Link>
          </li>
          <li>
            <Link to="/o-grande-dia">{t.nav.day}</Link>
          </li>
          <li>
            <Link to="/transmissao">{t.nav.stream}</Link>
          </li>
          <li>
            <Link to="/galeria">{t.nav.gallery}</Link>
          </li>
          <li>
            <Link to="/upload">{t.nav.upload}</Link>
          </li>
          <li>
            <Link to="/pix">{t.nav.pix}</Link>
          </li>
        </ul>

        <p className={styles.note}>{t.footer.note}</p>
      </div>
    </footer>
  );
}
