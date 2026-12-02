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
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.text}>
            <p className="eyebrow" data-reveal>
              Boas-vindas
            </p>
            <h2 id="welcome-title" className={styles.title} data-reveal>
              Que alegria ter você <em>aqui!</em>
            </h2>
            <div className={styles.body} data-reveal>
              <p>
                Este site é o nosso cantinho para tudo o que envolve o casamento: a nossa história (improvável, como
                você vai ver), as informações do grande dia, o Pix para quem quiser nos presentear e, claro, a galeria
                com as fotos e os vídeos de quem estiver com a gente.
              </p>
              <p>
                Fique à vontade para explorar. E, no dia, não se esqueça: cada registro que você enviar ajuda a contar o
                próximo capítulo dessa história.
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
      </div>
    </section>
  );
}
