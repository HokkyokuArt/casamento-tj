import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { PageHeading } from '../../components/PageHeading/PageHeading';
import { StreamAccess } from './StreamAccess';
import styles from './StreamPage.module.css';

const STEPS = [
  {
    title: 'Antes do dia',
    text: 'Instale o aplicativo Zoom no celular ou no computador. Se preferir, dá para assistir pelo navegador, sem instalar nada.',
  },
  {
    title: 'No horário',
    text: 'Alguns minutos antes das 10h (horário de Brasília), volte a esta página e toque em “Entrar na transmissão”.',
  },
  {
    title: 'Se o Zoom pedir',
    text: 'Digite o ID da reunião e a senha que aparecem acima. Use o ícone ao lado de cada um para copiar.',
  },
  {
    title: 'Durante a cerimônia',
    text: 'Deixe o microfone desligado, para não interromper, e aproveite esse momento com a gente.',
  },
];

/** Página "Transmissão": acesso ao Zoom e passo a passo para quem não puder estar presente. */
export function StreamPage() {
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  return (
    <div ref={scope}>
      <title>Transmissão · Tiemi & Jean</title>

      <div className="container">
        <PageHeading
          index="03"
          eyebrow="Transmissão pelo Zoom"
          title={
            <>
              Não vai poder estar <em>presente?</em>
            </>
          }
          lead="Assista de onde estiver. A cerimônia será transmitida ao vivo pelo Zoom, para que ninguém fique de fora desse momento."
        />
      </div>

      <StreamAccess />

      <section className={styles.section} aria-labelledby="how-title">
        <div className="container">
          <div className={styles.header}>
            <p className="eyebrow" data-reveal>
              Passo a passo
            </p>
            <h2 id="how-title" className={styles.title} data-reveal>
              Como <em>assistir</em>
            </h2>
          </div>

          <ol className={styles.steps}>
            {STEPS.map((step, index) => (
              <li key={step.title} className={styles.step} data-reveal>
                <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.text}>{step.text}</p>
              </li>
            ))}
          </ol>

          <p className={styles.note} data-reveal>
            Quer saber como vai ser o dia? Veja a <Link to="/o-grande-dia">programação completa</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}
