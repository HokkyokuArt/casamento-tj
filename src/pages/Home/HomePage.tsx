import { useRef } from 'react';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { Hero } from './sections/Hero';
import { Ribbon } from './sections/Ribbon';
import { Welcome } from './sections/Welcome';
import { Explore } from './sections/Explore';
import { Upcoming } from './sections/Upcoming';

/**
 * Página inicial montada por seções independentes.
 * Novas seções (história, cerimônia, localização…) entram aqui, na ordem desejada.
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
      <Upcoming />
    </div>
  );
}
