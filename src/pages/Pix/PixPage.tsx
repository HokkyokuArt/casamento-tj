import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { PageHeading } from '../../components/PageHeading/PageHeading';
import { QrCode } from '../../components/QrCode/QrCode';
import { config } from '../../config';
import { useI18n } from '../../i18n';
import { copyText } from '../../utils/clipboard';
import { buildPixPayload } from '../../utils/pix';
import styles from './PixPage.module.css';

type Copied = 'code' | 'key' | 'failed' | null;


/**
 * Página de presente via Pix.
 * O QR Code e o "Pix copia e cola" são gerados no navegador a partir de `config.pix`,
 * sem valor fixo: quem contribui escolhe o valor no app do banco.
 */
export function PixPage() {
  const { t } = useI18n();
  const x = t.pix;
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
      <title>{t.meta.pageTitle(x.title)}</title>

      <PageHeading
        index="06"
        eyebrow={x.eyebrow}
        title={
          <>
            {x.heading.before}
            <em>{x.heading.accent}</em>
          </>
        }
        lead={x.lead}
      />

      <section className={styles.card} aria-label={x.cardAria} data-reveal>
        <figure className={styles.qr}>
          <QrCode value={payload} label={x.qrLabel(holderName)} className={styles.qrImage} />
          <figcaption className={styles.qrCaption}>{x.qrCaption}</figcaption>
        </figure>

        <div className={styles.body}>
          <dl className={styles.details}>
            <div className={styles.detail}>
              <dt>{x.holder}</dt>
              <dd className={styles.holder}>{holderName}</dd>
            </div>
            <div className={styles.detail}>
              <dt>{x.key}</dt>
              <dd className={styles.key}>{key}</dd>
            </div>
          </dl>

          <div className={styles.actions}>
            <button type="button" className="button" onClick={() => void handleCopy('code')}>
              {x.copyCode}
            </button>
            <button type="button" className="button button--ghost" onClick={() => void handleCopy('key')}>
              {x.copyKey}
            </button>
          </div>

          <p className={styles.feedback} role="status" aria-live="polite" data-tone={copied === 'failed' ? 'error' : 'ok'}>
            {copied ? x.feedback[copied] : ''}
          </p>

          {showCode ? (
            <textarea
              className={styles.code}
              readOnly
              value={payload}
              rows={4}
              aria-label={x.codeAria}
              onFocus={(event) => event.currentTarget.select()}
            />
          ) : (
            <button type="button" className={styles.linkButton} onClick={() => setShowCode(true)}>
              {x.showCode}
            </button>
          )}

          <div className={styles.howTo}>
            <h2 className={styles.howToTitle}>{x.howTitle}</h2>
            <ol className={styles.steps}>
              <li>
                <strong>{x.steps.phone.strong}</strong>
                {x.steps.phone.text}
              </li>
              <li>
                <strong>{x.steps.computer.strong}</strong>
                {x.steps.computer.text}
              </li>
              <li>{x.steps.confirm(holderName)}</li>
            </ol>
          </div>
        </div>
      </section>

      <p className={styles.note} data-reveal>
        {x.note.before}
        <Link to="/upload">{x.note.link}</Link>
        {x.note.after}
      </p>
    </div>
  );
}
