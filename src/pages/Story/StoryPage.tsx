import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { PageHeading } from '../../components/PageHeading/PageHeading';
import { STORY_SUMMARY } from '../../content/story';
import { Timeline } from './Timeline';
import styles from './StoryPage.module.css';

/**
 * Página "Nossa história": resumo no início e, depois, a linha do tempo detalhada.
 * Textos em `src/content/story.ts` e `src/content/timeline.ts`.
 */
export function StoryPage() {
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  return (
    <div ref={scope} className="container">
      <title>Nossa história · Tiemi & Jean</title>

      <PageHeading
        index="01"
        eyebrow="Nossa história"
        title={
          <>
            Uma história <em>improvável</em>
          </>
        }
      />

      <section className={styles.summary} aria-label="Resumo da nossa história">
        {STORY_SUMMARY.map((paragraph) => (
          <p key={paragraph} data-reveal>
            {paragraph}
          </p>
        ))}
        <a href="#linha-do-tempo" className={styles.jump} data-reveal>
          Ler a história completa <span aria-hidden="true">↓</span>
        </a>
      </section>

      <Timeline />

      <p className={styles.note} data-reveal>
        O resto, a gente vive junto. Até lá, <Link to="/upload">compartilhe suas fotos</Link> do grande dia.
      </p>
    </div>
  );
}
