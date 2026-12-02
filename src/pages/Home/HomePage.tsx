import { useRef } from 'react';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { config } from '../../config';
import { useI18n } from '../../i18n';
import { formatDottedDate } from '../../utils/format';
import { Explore } from './sections/Explore';
import { Hero } from './sections/Hero';
import { Ribbon } from './sections/Ribbon';
import { Welcome } from './sections/Welcome';

/**
 * Página inicial: abertura, boas-vindas e o índice que leva às outras páginas.
 * As informações do dia ficam em /o-grande-dia.
 */
export function HomePage() {
  const { t, locale } = useI18n();
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  return (
    <div ref={scope}>
      <title>{t.meta.siteTitle(formatDottedDate(config.weddingDate, locale))}</title>
      <Hero />
      <Ribbon />
      <Welcome />
      <Explore />
    </div>
  );
}
