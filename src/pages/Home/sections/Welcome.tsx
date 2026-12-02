import { config } from '../../../config';
import { useI18n } from '../../../i18n';
import styles from './Welcome.module.css';

function daysUntil(target: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

function Countdown() {
  const { t } = useI18n();
  const days = daysUntil(config.weddingDate);
  const text = t.welcome.countdown;

  if (days > 0) {
    return (
      <>
        <span className={styles.countNumber}>{days}</span>
        <span className={styles.countLabel}>{text.days(days)}</span>
      </>
    );
  }
  if (days === 0) {
    return (
      <>
        <span className={styles.countNumber}>{text.today}</span>
        <span className={styles.countLabel}>{text.todayLabel}</span>
      </>
    );
  }
  return (
    <>
      <span className={styles.countNumber}>{text.after}</span>
      <span className={styles.countLabel}>{text.afterLabel}</span>
    </>
  );
}

export function Welcome() {
  const { t } = useI18n();
  return (
    <section id="boas-vindas" className={styles.section} aria-labelledby="welcome-title">
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.text}>
            <p className="eyebrow" data-reveal>
              {t.welcome.eyebrow}
            </p>
            <h2 id="welcome-title" className={styles.title} data-reveal>
              {t.welcome.title.before}
              <em>{t.welcome.title.accent}</em>
            </h2>
            <div className={styles.body} data-reveal>
              {t.welcome.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <p className={styles.signature} data-reveal>
              {t.welcome.signature} <span className="names-accent">Tiemi</span> &amp; <span className="names-accent">Jean</span>
            </p>
          </div>

          <aside className={styles.countdown} aria-label={t.welcome.countdownAria} data-reveal>
            <Countdown />
          </aside>
        </div>
      </div>
    </section>
  );
}
