import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { PageHeading } from '../../components/PageHeading/PageHeading';
import { useI18n } from '../../i18n';

export function NotFoundPage() {
  const { t } = useI18n();
  const n = t.notFound;
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  return (
    <div ref={scope} className="container">
      <title>{t.meta.pageTitle(n.title)}</title>
      <PageHeading
        index="404"
        eyebrow={n.eyebrow}
        title={
          <>
            {n.heading.before}
            <em>{n.heading.accent}</em>
          </>
        }
        lead={n.lead}
      />
      <Link to="/" className="button" data-animate="fade">
        {n.back} <span className="arrow" aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
