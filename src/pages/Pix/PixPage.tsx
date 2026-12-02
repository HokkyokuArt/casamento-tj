import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { PageHeading } from '../../components/PageHeading/PageHeading';
import { QrCode } from '../../components/QrCode/QrCode';
import { config } from '../../config';
import { copyText } from '../../utils/clipboard';
import { buildPixPayload } from '../../utils/pix';
import styles from './PixPage.module.css';

type Copied = 'code' | 'key' | 'failed' | null;

const FEEDBACK: Record<Exclude<Copied, null>, string> = {
  code: 'Código copiado! Agora abra o app do banco e escolha “Pix copia e cola”.',
  key: 'Chave copiada! No app do banco, escolha pagar com chave Pix e cole.',
  failed: 'Não foi possível copiar automaticamente. Selecione o código abaixo e copie manualmente.',
};

/**
 * Página de presente via Pix.
 * O QR Code e o "Pix copia e cola" são gerados no navegador a partir de `config.pix`,
 * sem valor fixo: quem contribui escolhe o valor no app do banco.
 */
export function PixPage() {
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  const { key, holderName, city } = config.pix;
  const payload = useMemo(() => buildPixPayload({ key, name: holderName, city }), [key, holderName, city]);

  const [copied, setCopied] = useState<Copied>(null);
  const [showCode, setShowCode] = useState(false);

  // A mensagem de "copiado" some sozinha depois de alguns segundos
  useEffect(() => {
    if (copied !== 'code' && copied !== 'key') return;
    const timer = window.setTimeout(() => setCopied(null), 6000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopy(kind: 'code' | 'key') {
    const ok = await copyText(kind === 'code' ? payload : key);
    setCopied(ok ? kind : 'failed');
    if (!ok) setShowCode(true);
  }

  return (
    <div ref={scope} className="container">
      <title>Presente · Tiemi & Jean</title>

      <PageHeading
        index="06"
        eyebrow="Presente"
        title={
          <>
            Um gesto de <em>carinho</em>
          </>
        }
        lead="Sua presença é o nosso maior presente. Para quem quiser nos presentear de outra forma, deixamos aqui o nosso Pix. Qualquer valor é recebido com muito carinho."
      />

      <section className={styles.card} aria-label="Contribuição via Pix" data-reveal>
        <figure className={styles.qr}>
          <QrCode value={payload} label={`QR Code Pix para ${holderName}`} className={styles.qrImage} />
          <figcaption className={styles.qrCaption}>Aponte a câmera do app do banco</figcaption>
        </figure>

        <div className={styles.body}>
          <dl className={styles.details}>
            <div className={styles.detail}>
              <dt>Titular</dt>
              <dd className={styles.holder}>{holderName}</dd>
            </div>
            <div className={styles.detail}>
              <dt>Chave Pix (aleatória)</dt>
              <dd className={styles.key}>{key}</dd>
            </div>
          </dl>

          <div className={styles.actions}>
            <button type="button" className="button" onClick={() => void handleCopy('code')}>
              Copiar Pix copia e cola
            </button>
            <button type="button" className="button button--ghost" onClick={() => void handleCopy('key')}>
              Copiar chave
            </button>
          </div>

          <p className={styles.feedback} role="status" aria-live="polite" data-tone={copied === 'failed' ? 'error' : 'ok'}>
            {copied ? FEEDBACK[copied] : ''}
          </p>

          {showCode ? (
            <textarea
              className={styles.code}
              readOnly
              value={payload}
              rows={4}
              aria-label="Código Pix copia e cola"
              onFocus={(event) => event.currentTarget.select()}
            />
          ) : (
            <button type="button" className={styles.linkButton} onClick={() => setShowCode(true)}>
              Ver o código Pix copia e cola
            </button>
          )}

          <div className={styles.howTo}>
            <h2 className={styles.howToTitle}>Como contribuir</h2>
            <ol className={styles.steps}>
              <li>
                <strong>Pelo celular:</strong> toque em “Copiar Pix copia e cola”, abra o app do banco e cole o código
                na opção Pix copia e cola.
              </li>
              <li>
                <strong>Pelo computador:</strong> abra o app do banco no celular e leia o QR Code.
              </li>
              <li>Escolha o valor e confira se o nome do titular é {holderName} antes de confirmar.</li>
            </ol>
          </div>
        </div>
      </section>

      <p className={styles.note} data-reveal>
        Obrigado pelo carinho! E no dia, não esqueça de <Link to="/upload">compartilhar suas fotos</Link>.
      </p>
    </div>
  );
}
