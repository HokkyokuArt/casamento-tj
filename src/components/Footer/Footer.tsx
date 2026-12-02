import { Link } from 'react-router-dom';
import { config } from '../../config';
import { formatDottedDate } from '../../utils/format';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p className={styles.signature}>
          <span className="names-accent">Tiemi</span> <span className={styles.amp}>&amp;</span>{' '}
          <span className="names-accent">Jean</span>
        </p>
        <p className={styles.date}>{formatDottedDate(config.weddingDate)}</p>

        <ul className={styles.links}>
          <li>
            <Link to="/nossa-historia">Nossa história</Link>
          </li>
          <li>
            <Link to="/o-grande-dia">O grande dia</Link>
          </li>
          <li>
            <Link to="/transmissao">Transmissão</Link>
          </li>
          <li>
            <Link to="/galeria">Galeria</Link>
          </li>
          <li>
            <Link to="/upload">Enviar fotos</Link>
          </li>
          <li>
            <Link to="/pix">Presente</Link>
          </li>
        </ul>

        <p className={styles.note}>Feito com carinho para celebrar com quem amamos.</p>
      </div>
    </footer>
  );
}
