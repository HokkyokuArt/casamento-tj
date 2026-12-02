import { config } from '../../../config';
import { SCHEDULE } from '../../../content/schedule';
import { VENUE } from '../../../content/venue';
import { formatLongDate, formatWeekday } from '../../../utils/format';
import styles from './Schedule.module.css';

/** Seção "Programação": a sequência do dia, toda no mesmo local. */
export function Schedule() {
  const date = config.weddingDate;

  return (
    <section id="programacao" className={styles.section} aria-labelledby="schedule-title">
      <div className="container">
        <div className={styles.header}>
          <p className="eyebrow" data-reveal>
            Programação
          </p>
          <h2 id="schedule-title" className={styles.title} data-reveal>
            <span className={styles.weekday}>{formatWeekday(date)},</span> <em>{formatLongDate(date)}</em>
          </h2>
        </div>

        <ol className={styles.steps}>
          {SCHEDULE.map((item) => (
            <li key={item.title} className={styles.step} data-reveal>
              <p className={styles.when}>{item.when}</p>
              <h3 className={styles.stepTitle}>{item.title}</h3>
              <ul className={styles.moments}>
                {item.moments.map((moment) => (
                  <li key={moment}>{moment}</li>
                ))}
              </ul>
              {item.tip ? (
                <p className={styles.tip}>
                  <span className={styles.tipMark} aria-hidden="true">
                    ✦
                  </span>
                  {item.tip}
                </p>
              ) : null}
            </li>
          ))}
        </ol>

        <p className={styles.note} data-reveal>
          Tudo acontece no mesmo lugar: <strong>{VENUE.name}</strong>.{' '}
          <a href="#localizacao" className={styles.link}>
            Ver localização ↓
          </a>
        </p>
      </div>
    </section>
  );
}
