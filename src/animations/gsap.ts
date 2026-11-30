/**
 * Registro central do GSAP e das configurações de movimento do site.
 * Importe `gsap`, `ScrollTrigger` e `useGSAP` sempre daqui.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

gsap.defaults({ ease: 'power3.out', duration: 0.9 });

export const EASE_SOFT = 'power2.out';
export const EASE_EDITORIAL = 'expo.out';

/** Respeita a preferência do sistema "reduzir movimento". */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export { gsap, ScrollTrigger, useGSAP };
