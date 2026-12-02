import { Link } from 'react-router-dom';
import {
  VENUE,
  VENUE_EMBED_URL,
  VENUE_FULL_ADDRESS,
  VENUE_NAME,
  VENUE_PARKING,
  VENUE_WAZE_URL,
} from '../../../content/venue';
import { useI18n } from '../../../i18n';
import styles from './Location.module.css';

/** Seção "Localização": endereço, atalhos para Google Maps e Waze e mapa incorporado. */
export function Location() {
  const { t, lang } = useI18n();
  return (
    <section id="localizacao" className={styles.section} aria-labelledby="location-title">
      <div className="container">
        <div className={styles.header}>
          <p className="eyebrow" data-reveal>
            {t.day.location.eyebrow}
          </p>
          <h2 id="location-title" className={styles.title} data-reveal>
            {t.day.location.heading.before}
            <em>{t.day.location.heading.accent}</em>
          </h2>
        </div>

        <div className={styles.grid}>
          <div className={styles.text}>
            <address className={styles.address} data-reveal>
              <span className={styles.venue}>{VENUE_NAME[lang]}</span>
              <span>{VENUE.street}</span>
              <span>
                {VENUE.district} · {VENUE.city}
              </span>
              <span className={styles.zipLine}>
                <span className={styles.zip}>
                  {t.day.location.zip} {VENUE.zip}
                </span>
                <span className={styles.dot} aria-hidden="true">
                  ·
                </span>
                <span className={styles.parking}>
                  <span className={styles.parkingIcon} aria-hidden="true">
                    P
                  </span>
                  {VENUE_PARKING[lang]}
                </span>
              </span>
            </address>

            <div className={styles.actions} data-reveal>
              <a className="button" href={VENUE.googleMapsUrl} target="_blank" rel="noopener noreferrer">
                {t.day.location.googleMaps}
              </a>
              <a className="button button--ghost" href={VENUE_WAZE_URL} target="_blank" rel="noopener noreferrer">
                {t.day.location.waze}
              </a>
            </div>

            <Link to="/transmissao" className={styles.remote} data-reveal>
              {t.day.location.remote} <span aria-hidden="true">→</span>
            </Link>
          </div>

          <figure className={styles.map} data-reveal>
            <iframe
              src={VENUE_EMBED_URL}
              title={t.day.location.mapTitle(`${VENUE_NAME[lang]}, ${VENUE_FULL_ADDRESS}`)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
