import { useRef } from 'react';
import { EASE_EDITORIAL, gsap, prefersReducedMotion, useGSAP } from '../../../animations/gsap';
import desenho from '../../../assets/desenho_tj.webp';
import { config } from '../../../config';
import { CEREMONY_TIME } from '../../../content/schedule';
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

      // Cartão 3D no computador: desenho + arco inclinam acompanhando o mouse.
      // Só com mouse (não em telas de toque) e nunca com "reduzir movimento" (retorno lá em cima).
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      const card = scope.current?.querySelector<HTMLElement>('[data-hero="card"]');
      const art = scope.current?.querySelector<HTMLElement>('[data-hero="art"]');
      const arch = scope.current?.querySelector<HTMLElement>('[data-hero="arch"]');
      if (!card || !art || !arch) return;

      gsap.set(card, { transformPerspective: 1000 });
      const smooth = { duration: 0.8, ease: 'power3.out' };
      const rotateX = gsap.quickTo(card, 'rotationX', smooth);
      const rotateY = gsap.quickTo(card, 'rotationY', smooth);
      const artX = gsap.quickTo(art, 'x', smooth);
      const archX = gsap.quickTo(arch, 'x', smooth);

      const onMove = (event: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5; // -0,5 (esquerda) a 0,5 (direita)
        const py = (event.clientY - rect.top) / rect.height - 0.5; // -0,5 (topo) a 0,5 (base)
        rotateY(px * 15);
        rotateX(py * -11.25);
        // profundidade: o desenho anda um pouco a favor do mouse e o arco um pouco contra
        artX(px * 17.5);
        archX(px * -7.5);
        // posição do reflexo de luz
        card.style.setProperty('--glare-x', `${(px + 0.5) * 100}%`);
        card.style.setProperty('--glare-y', `${(py + 0.5) * 100}%`);
      };
      const onEnter = () => card.setAttribute('data-hover', '');
      const onLeave = () => {
        card.removeAttribute('data-hover');
        rotateX(0);
        rotateY(0);
        artX(0);
        archX(0);
      };

      card.addEventListener('pointerenter', onEnter);
      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);
      return () => {
        card.removeEventListener('pointerenter', onEnter);
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
      };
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
            <div className={styles.card} data-hero="card">
              <span className={styles.arch} data-hero="arch" aria-hidden="true">
                <span className={styles.sun} />
                <span className={styles.glare} />
              </span>
              <img
                className={styles.drawing}
                src={desenho}
                width={848}
                height={1084}
                alt="Ilustração em aquarela de Tiemi e Jean vestidos de noivos: ela sorri com um buquê de flores laranja, e ele beija a testa dela."
                data-hero="art"
              />
            </div>
            <figcaption className={styles.credit} data-hero="meta">
              Ilustração feita pela noiva
            </figcaption>
          </figure>
        </div>

        <div className={styles.meta}>
          <span className={styles.rule} data-hero="rule" aria-hidden="true" />
          <p className={styles.date} data-hero="meta">
            <span className={styles.weekday}>
              {formatWeekday(date)} · {CEREMONY_TIME}
            </span>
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
