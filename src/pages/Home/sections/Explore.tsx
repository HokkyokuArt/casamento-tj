import { Link } from 'react-router-dom';
import styles from './Explore.module.css';

interface Entry {
  to: string;
  title: string;
  description: string;
}

const ENTRIES: Entry[] = [
  {
    to: '/nossa-historia',
    title: 'Nossa história',
    description: 'Do macarrão ao hashi: como uma história improvável chegou até aqui.',
  },
  {
    to: '/o-grande-dia',
    title: 'O grande dia',
    description: 'Programação, localização e alguns detalhes para os convidados.',
  },
  {
    to: '/transmissao',
    title: 'Transmissão',
    description: 'Não vai poder estar presente? Assista à cerimônia ao vivo pelo Zoom, de onde estiver.',
  },
  {
    to: '/galeria',
    title: 'Galeria',
    description: 'As fotos e os vídeos do grande dia, vistos pelos olhos de quem esteve lá.',
  },
  {
    to: '/upload',
    title: 'Envie suas fotos',
    description: 'No dia e depois dele, compartilhe seus registros. Sem cadastro, só o seu nome.',
  },
  {
    to: '/pix',
    title: 'Presente',
    description: 'Se quiser nos presentear, você pode contribuir com qualquer valor via Pix.',
  },
];

export function Explore() {
  return (
    <section className={styles.section} aria-labelledby="explore-title">
      <span className={styles.watermark} aria-hidden="true">
        &amp;
      </span>
      <div className={`container ${styles.inner}`}>
        <div className={styles.header}>
          <p className="eyebrow" data-reveal>
            Índice
          </p>
          <h2 id="explore-title" className={styles.title} data-reveal>
            Por onde <em>começar</em>
          </h2>
        </div>

        <ol className={styles.list}>
          {ENTRIES.map((entry, index) => (
            <li key={entry.to} data-reveal>
              <Link to={entry.to} className={styles.entry}>
                <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
                <span className={styles.entryTitle}>{entry.title}</span>
                <span className={styles.description}>{entry.description}</span>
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
