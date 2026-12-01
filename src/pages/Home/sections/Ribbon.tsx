import { config } from '../../../config';
import { formatLongDate } from '../../../utils/format';
import styles from './Ribbon.module.css';

/**
 * Faixa em laranja queimado com texto correndo: quebra o bege entre o hero e as boas-vindas.
 * Decorativa (aria-hidden): o conteúdo já está no resto da página.
 * Com "reduzir movimento", fica parada.
 */
export function Ribbon() {
  const phrases = [
    'Tiemi & Jean',
    formatLongDate(config.weddingDate),
    'uma história improvável',
    'do macarrão ao hashi',
    'compartilhe seus registros',
  ];
  // Duas cópias idênticas lado a lado: a animação desloca 50% e recomeça sem emenda
  const sequence = [...phrases, ...phrases];

  return (
    <div className={styles.ribbon} aria-hidden="true">
      <div className={styles.track}>
        {[0, 1].map((copy) => (
          <span key={copy} className={styles.group}>
            {sequence.map((phrase, index) => (
              <span key={`${copy}-${index}`} className={styles.item}>
                {phrase}
                <span className={styles.star}>✦</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
