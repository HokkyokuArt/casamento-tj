import { useRef } from 'react';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { Explore } from './sections/Explore';
import { Hero } from './sections/Hero';
import { Ribbon } from './sections/Ribbon';
import { Welcome } from './sections/Welcome';

/**
 * Página inicial: abertura, boas-vindas e o índice que leva às outras páginas.
 * As informações do dia ficam em /o-grande-dia.
 */
export function HomePage() {
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  return (
    <div ref={scope}>
      <title>Tiemi & Jean · 19.12.2026</title>
      <Hero />
      <Ribbon />
      <Welcome />
      <Explore />
    </div>
  );
}
