import type { RefObject } from 'react';
import { EASE_EDITORIAL, gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from './gsap';

/**
 * Animações padrão de página, guiadas por atributos no HTML:
 *
 *   data-animate="title"  → título surge de baixo, em sequência (entrada da página)
 *   data-animate="fade"   → aparece suavemente logo após os títulos
 *   data-reveal           → aparece quando entra na tela (rolagem)
 *
 * Com "reduzir movimento" ativo, nada é animado e o conteúdo aparece direto.
 */
export function usePageAnimations(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const titles = gsap.utils.toArray<HTMLElement>('[data-animate="title"]');
      const fades = gsap.utils.toArray<HTMLElement>('[data-animate="fade"]');

      const timeline = gsap.timeline({ defaults: { ease: EASE_EDITORIAL } });
      if (titles.length) {
        timeline.from(titles, { yPercent: 60, autoAlpha: 0, duration: 1.2, stagger: 0.12 });
      }
      if (fades.length) {
        timeline.from(fades, { y: 16, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, titles.length ? '-=0.8' : 0);
      }

      const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      if (reveals.length) {
        gsap.set(reveals, { y: 28, autoAlpha: 0 });
        ScrollTrigger.batch(reveals, {
          start: 'top 88%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.1, ease: EASE_EDITORIAL }),
        });
      }
    },
    { scope },
  );
}
