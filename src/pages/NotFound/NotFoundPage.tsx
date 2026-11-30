import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { PageHeading } from '../../components/PageHeading/PageHeading';

export function NotFoundPage() {
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  return (
    <div ref={scope} className="container">
      <title>Página não encontrada · Tiemi & Jean</title>
      <PageHeading
        index="404"
        eyebrow="Página não encontrada"
        title={
          <>
            Este caminho <em>não existe.</em>
          </>
        }
        lead="Talvez o link esteja incompleto. Que tal voltar para o início?"
      />
      <Link to="/" className="button" data-animate="fade">
        Voltar ao início <span className="arrow" aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
