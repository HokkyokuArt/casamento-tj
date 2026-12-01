import { useRef } from 'react';
import { EASE_EDITORIAL, gsap, prefersReducedMotion, useGSAP } from '../../../animations/gsap';
import desenho from '../../../assets/desenho_tj.webp';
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
        .from(
          '[data-hero="arch"]',
          { scaleY: 0.6, autoAlpha: 0, transformOrigin: 'bottom center', duration: 1.8 },
          0.35,
        )
        .from('[data-hero="art"]', { autoAlpha: 0, y: 48, duration: 1.8 }, 0.6)
        .from('[data-hero="rule"]', { scaleX: 0, transformOrigin: 'left center', duration: 1.4 }, 0.9)
        .from('[data-hero="meta"]', { autoAlpha: 0, y: 12, duration: 1, stagger: 0.1 }, 1.05);

      // Parallax suave: o desenho sobe um pouco mais devagar que a página
      gsap.to('[data-hero="art"]', {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: { trigger: scope.current, start: 'top top', end: 'bottom top', scrub: true },
      });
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

        <div className={styles.stage}>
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

          <figure className={styles.artwork}>
            <span className={styles.arch} data-hero="arch" aria-hidden="true">
              <span className={styles.sun} />
            </span>
            <img
              className={styles.drawing}
              src={desenho}
              width={848}
              height={1084}
              alt="Ilustração em aquarela de Tiemi e Jean vestidos de noivos: ela sorri com um buquê de flores laranja, e ele beija a testa dela."
              data-hero="art"
            />
            <figcaption className={styles.credit} data-hero="meta">
              Ilustração feita pela noiva
            </figcaption>
          </figure>
        </div>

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
