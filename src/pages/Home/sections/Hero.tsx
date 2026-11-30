import { useRef } from 'react';
import { EASE_EDITORIAL, gsap, prefersReducedMotion, useGSAP } from '../../../animations/gsap';
import { config } from '../../../config';
import { formatLongDate, formatRomanDate, formatWeekday } from '../../../utils/format';
import styles from './Hero.module.css';

export function Hero() {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: EASE_EDITORIAL } })
        .from('[data-hero="topline"]', { autoAlpha: 0, y: -8, duration: 0.8 })
        .from('[data-hero="name"]', { yPercent: 105, duration: 1.6, stagger: 0.18 }, 0.15)
        .from('[data-hero="ring"]', { scale: 0.6, autoAlpha: 0, duration: 1.8 }, 0.4)
        .from('[data-hero="amp"]', { autoAlpha: 0, scale: 0.85, rotate: -6, duration: 1.6 }, 0.55)
        .from('[data-hero="rule"]', { scaleX: 0, transformOrigin: 'left center', duration: 1.4 }, 0.9)
        .from('[data-hero="meta"]', { autoAlpha: 0, y: 12, duration: 1, stagger: 0.1 }, 1.05);
    },
    { scope },
  );

  const date = config.weddingDate;

  return (
    <section ref={scope} className={styles.hero} aria-labelledby="hero-title">
      <div className={`container ${styles.inner}`}>
        <div className={styles.topline} data-hero="topline">
          <span>Casamento</span>
          <span className={styles.roman}>{formatRomanDate(date)}</span>
        </div>

        <h1 id="hero-title" className={styles.names}>
          <span className={styles.mask}>
            <span className={`${styles.name} names-accent`} data-hero="name">
              Tiemi
            </span>
          </span>
          <span className={styles.ampersand}>
            <span className={styles.ring} data-hero="ring" aria-hidden="true" />
            <span className={styles.amp} data-hero="amp">
              &amp;
            </span>
          </span>
          <span className={`${styles.mask} ${styles.maskRight}`}>
            <span className={`${styles.name} names-accent`} data-hero="name">
              Jean
            </span>
          </span>
        </h1>

        <div className={styles.meta}>
          <span className={styles.rule} data-hero="rule" aria-hidden="true" />
          <p className={styles.date} data-hero="meta">
            <span className={styles.weekday}>{formatWeekday(date)}</span>
            <time dateTime={date.toISOString().slice(0, 10)}>{formatLongDate(date)}</time>
          </p>
          <a href="#boas-vindas" className={styles.scrollCue} data-hero="meta">
            Boas-vindas
            <span className={styles.scrollLine} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
