import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { EASE_EDITORIAL, gsap, prefersReducedMotion, useGSAP } from '../../animations/gsap';
import styles from './Upload.module.css';

interface UploadResultProps {
  authorName: string;
  sentCount: number;
  failedCount: number;
  removedCount: number;
  onRetry: () => void;
  onReset: () => void;
}

export function UploadResult({
  authorName,
  sentCount,
  failedCount,
  removedCount,
  onRetry,
  onReset,
}: UploadResultProps) {
  const scope = useRef<HTMLDivElement>(null);
  const firstName = authorName.split(' ')[0];
  const allSent = failedCount === 0;

  useGSAP(
    () => {
      // O formulário some ao concluir: leva o foco (e leitores de tela) ao resultado.
      scope.current?.focus({ preventScroll: true });
      scope.current?.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      if (prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: EASE_EDITORIAL } })
        // opacity (e não autoAlpha): visibility:hidden impediria o foco acima
        .from(scope.current, { opacity: 0, y: 24, duration: 0.9 })
        .fromTo(
          '[data-check-path]',
          { strokeDashoffset: 40 },
          { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' },
          0.2,
        )
        .from('[data-result-item]', { autoAlpha: 0, y: 12, duration: 0.8, stagger: 0.08 }, 0.4);
    },
    { scope },
  );

  return (
    <div ref={scope} className={styles.result} role="status" tabIndex={-1}>
      {allSent && (
        <svg className={styles.resultCheck} viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="25" />
          <path data-check-path d="M15 27l7 7 15-15" strokeDasharray="40" />
        </svg>
      )}

      <h2 className={styles.resultTitle} data-result-item>
        {allSent ? (
          <>
            Obrigado, <em>{firstName}</em>!
          </>
        ) : (
          'Alguns arquivos não foram enviados'
        )}
      </h2>

      <p className={styles.resultText} data-result-item>
        {sentCount > 0 &&
          `${sentCount} ${sentCount === 1 ? 'arquivo enviado' : 'arquivos enviados'} com sucesso. `}
        {removedCount > 0 &&
          `${removedCount} ${removedCount === 1 ? 'arquivo removido' : 'arquivos removidos'} da galeria. `}
        {!allSent
          ? `${failedCount} ${failedCount === 1 ? 'arquivo falhou' : 'arquivos falharam'}. Veja os detalhes abaixo e tente novamente.`
          : sentCount > 0
            ? 'Seus registros já fazem parte da nossa galeria. Vídeos podem levar alguns minutos para ficar disponíveis.'
            : ''}
      </p>

      {sentCount > 0 && (
        <p className={styles.resultHint} data-result-item>
          Enviou algo sem querer? Use “Remover” na lista abaixo ou ao abrir a foto na galeria. Funciona neste
          aparelho, no mesmo navegador, mesmo depois de fechar o site.
        </p>
      )}

      <div className={styles.resultActions} data-result-item>
        {!allSent && (
          <button type="button" className="button" onClick={onRetry}>
            Tentar novamente
          </button>
        )}
        <Link to="/galeria" className={allSent ? 'button' : 'button button--ghost'}>
          Ver a galeria <span className="arrow" aria-hidden="true">→</span>
        </Link>
        <button type="button" className="button button--ghost" onClick={onReset}>
          Enviar mais
        </button>
      </div>
    </div>
  );
}
