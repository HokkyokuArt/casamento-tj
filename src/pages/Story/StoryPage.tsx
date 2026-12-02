import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { PageHeading } from '../../components/PageHeading/PageHeading';
import { STORY_SUMMARY } from '../../content/story';
import { useI18n } from '../../i18n';
import { Timeline } from './Timeline';
import styles from './StoryPage.module.css';

/**
 * Página "Nossa história": resumo no início e, depois, a linha do tempo detalhada.
 * Textos em `src/content/story.ts` e `src/content/timeline.ts`.
 */
export function StoryPage() {
  const { t, lang } = useI18n();
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  return (
    <div ref={scope} className="container">
      <title>{t.meta.pageTitle(t.story.title)}</title>

      <PageHeading
        index="01"
        eyebrow={t.story.eyebrow}
        title={
          <>
            {t.story.heading.before}
            <em>{t.story.heading.accent}</em>
          </>
        }
      />

      <section className={styles.summary} aria-label={t.story.summaryAria}>
        {STORY_SUMMARY[lang].map((paragraph) => (
          <p key={paragraph} data-reveal>
            {paragraph}
          </p>
        ))}
        <a href="#linha-do-tempo" className={styles.jump} data-reveal>
          {t.story.readAll} <span aria-hidden="true">↓</span>
        </a>
      </section>

      <Timeline />

      <p className={styles.note} data-reveal>
        {t.story.note.before}
        <Link to="/upload">{t.story.note.link}</Link>
        {t.story.note.after}
      </p>
    </div>
  );
}
