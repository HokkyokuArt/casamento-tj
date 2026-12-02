import { Link } from 'react-router-dom';
import { VENUE, VENUE_EMBED_URL, VENUE_FULL_ADDRESS, VENUE_WAZE_URL } from '../../../content/venue';
import styles from './Location.module.css';

/** Seção "Localização": endereço, atalhos para Google Maps e Waze e mapa incorporado. */
export function Location() {
  return (
    <section id="localizacao" className={styles.section} aria-labelledby="location-title">
      <div className="container">
        <div className={styles.header}>
          <p className="eyebrow" data-reveal>
            Localização
          </p>
          <h2 id="location-title" className={styles.title} data-reveal>
            Onde vai ser o <em>grande dia?</em>
          </h2>
        </div>

        <div className={styles.grid}>
          <div className={styles.text}>
            <address className={styles.address} data-reveal>
              <span className={styles.venue}>{VENUE.name}</span>
              <span>{VENUE.street}</span>
              <span>
                {VENUE.district} · {VENUE.city}
              </span>
              <span className={styles.zipLine}>
                <span className={styles.zip}>CEP {VENUE.zip}</span>
                <span className={styles.dot} aria-hidden="true">
                  ·
                </span>
                <span className={styles.parking}>
                  <span className={styles.parkingIcon} aria-hidden="true">
                    P
                  </span>
                  {VENUE.parking}
                </span>
              </span>
            </address>

            <div className={styles.actions} data-reveal>
              <a className="button" href={VENUE.googleMapsUrl} target="_blank" rel="noopener noreferrer">
                Abrir no Google Maps
              </a>
              <a className="button button--ghost" href={VENUE_WAZE_URL} target="_blank" rel="noopener noreferrer">
                Abrir no Waze
              </a>
            </div>

            <Link to="/transmissao" className={styles.remote} data-reveal>
              E se você não puder estar presente? <span aria-hidden="true">→</span>
            </Link>
          </div>

          <figure className={styles.map} data-reveal>
            <iframe
              src={VENUE_EMBED_URL}
              title={`Mapa: ${VENUE.name}, ${VENUE_FULL_ADDRESS}`}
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
