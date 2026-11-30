import { config } from '../../../config';
import styles from './Welcome.module.css';

function daysUntil(target: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

function Countdown() {
  const days = daysUntil(config.weddingDate);

  if (days > 0) {
    return (
      <>
        <span className={styles.countNumber}>{days}</span>
        <span className={styles.countLabel}>{days === 1 ? 'dia para o grande dia' : 'dias para o grande dia'}</span>
      </>
    );
  }
  if (days === 0) {
    return (
      <>
        <span className={styles.countNumber}>Hoje</span>
        <span className={styles.countLabel}>é o grande dia</span>
      </>
    );
  }
  return (
    <>
      <span className={styles.countNumber}>Obrigado</span>
      <span className={styles.countLabel}>por celebrar conosco</span>
    </>
  );
}

export function Welcome() {
  return (
    <section id="boas-vindas" className={styles.section} aria-labelledby="welcome-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.text}>
          <p className="eyebrow" data-reveal>
            Boas-vindas
          </p>
          <h2 id="welcome-title" className={styles.title} data-reveal>
            Que alegria ter você <em>aqui.</em>
          </h2>
          <div className={styles.body} data-reveal>
            <p>
              Este é o nosso cantinho para reunir os momentos do casamento vistos pelos olhos de quem esteve com a
              gente. Um abraço, um brinde, a pista cheia: cada registro conta um pedacinho da nossa história.
            </p>
            <p>
              Envie suas fotos e vídeos e reviva o dia na galeria, junto com todos os convidados.
            </p>
          </div>
          <p className={styles.signature} data-reveal>
            Com carinho, <span className="names-accent">Tiemi</span> &amp; <span className="names-accent">Jean</span>
          </p>
        </div>

        <aside className={styles.countdown} aria-label="Contagem regressiva" data-reveal>
          <Countdown />
        </aside>
      </div>
    </section>
  );
}
