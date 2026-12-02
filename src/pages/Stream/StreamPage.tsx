import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { PageHeading } from '../../components/PageHeading/PageHeading';
import { useI18n } from '../../i18n';
import { StreamAccess } from './StreamAccess';
import styles from './StreamPage.module.css';


/** Página "Transmissão": acesso ao Zoom e passo a passo para quem não puder estar presente. */
export function StreamPage() {
  const { t } = useI18n();
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  return (
    <div ref={scope}>
      <title>{t.meta.pageTitle(t.stream.title)}</title>

      <div className="container">
        <PageHeading
          index="03"
          eyebrow={t.stream.eyebrow}
          title={
            <>
              {t.stream.heading.before}
              <em>{t.stream.heading.accent}</em>
            </>
          }
          lead={t.stream.lead}
        />
      </div>

      <StreamAccess />

      <section className={styles.section} aria-labelledby="how-title">
        <div className="container">
          <div className={styles.header}>
            <p className="eyebrow" data-reveal>
              {t.stream.howEyebrow}
            </p>
            <h2 id="how-title" className={styles.title} data-reveal>
              {t.stream.howHeading.before}
              <em>{t.stream.howHeading.accent}</em>
            </h2>
          </div>

          <ol className={styles.steps}>
            {t.stream.steps.map((step, index) => (
              <li key={step.title} className={styles.step} data-reveal>
                <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.text}>{step.text}</p>
              </li>
            ))}
          </ol>

          <p className={styles.note} data-reveal>
            {t.stream.note.before}
            <Link to="/o-grande-dia">{t.stream.note.link}</Link>
            {t.stream.note.after}
          </p>
        </div>
      </section>
    </div>
  );
}
