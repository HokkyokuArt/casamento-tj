import { config } from '../../../config';
import { SCHEDULE } from '../../../content/schedule';
import { VENUE_NAME } from '../../../content/venue';
import { useI18n } from '../../../i18n';
import { formatLongDate, formatWeekday } from '../../../utils/format';
import styles from './Schedule.module.css';

/** Seção "Programação": a sequência do dia, toda no mesmo local. */
export function Schedule() {
  const { t, lang, locale } = useI18n();
  const date = config.weddingDate;
  const weekday = formatWeekday(date, locale);
  const longDate = formatLongDate(date, locale);

  return (
    <section id="programacao" className={styles.section} aria-labelledby="schedule-title">
      <div className="container">
        <div className={styles.header}>
          <p className="eyebrow" data-reveal>
            {t.day.schedule.eyebrow}
          </p>
          <h2 id="schedule-title" className={styles.title} data-reveal>
            {lang === 'ja' ? (
              <>
                <em className={styles.nowrap}>{longDate}</em>
                <span className={styles.weekday}>
                  （{new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date)}）
                </span>
              </>
            ) : (
              <>
                <span className={styles.weekday}>{weekday},</span> <em>{longDate}</em>
              </>
            )}
          </h2>
        </div>

        <ol className={styles.steps}>
          {SCHEDULE[lang].map((item) => (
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
          {t.day.schedule.sameVenue} <strong>{VENUE_NAME[lang]}</strong>
          {t.common.period}{' '}
          <a href="#localizacao" className={styles.link}>
            {t.day.schedule.seeLocation} ↓
          </a>
        </p>
      </div>
    </section>
  );
}
