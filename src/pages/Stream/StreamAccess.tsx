import { useEffect, useState } from 'react';
import { STREAM, STREAM_TIMES } from '../../content/stream';
import { useI18n } from '../../i18n';
import { copyText } from '../../utils/clipboard';
import styles from './StreamAccess.module.css';

/**
 * Acesso à transmissão: botão "Entrar na transmissão" e a faixa com horários, ID e senha.
 * Os dados ficam em `src/content/stream.ts`; enquanto não existirem, mostra "em breve".
 */
export function StreamAccess() {
  const ready = Boolean(STREAM.url);
  const [copied, setCopied] = useState<string | null>(null);
  const { t, lang } = useI18n();

  // O ✓ de "copiado" volta a ser o ícone de copiar depois de alguns segundos
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopy(label: string, value: string) {
    if (await copyText(value)) setCopied(label);
  }

  const details = [
    ...STREAM_TIMES[lang].map((item) => ({ label: item.label, value: item.time, copyable: false })),
    { label: t.stream.meetingId, value: STREAM.meetingId, copyable: true },
    { label: t.stream.passcode, value: STREAM.passcode, copyable: true },
  ];

  return (
    <section className={styles.section} aria-label={t.stream.accessAria}>
      <div className="container">
        <div className={styles.access} data-reveal>
          {ready ? (
            <a className="button" href={STREAM.url} target="_blank" rel="noopener noreferrer">
              {t.stream.join}{' '}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </a>
          ) : (
            <p className={styles.pending}>{t.stream.pending}</p>
          )}
        </div>

        <dl className={styles.details} data-reveal>
          {details.map((item) => (
            <div key={item.label} className={styles.detail}>
              <dt className={styles.label}>
                {item.label}
                {item.copyable && item.value ? (
                  <button
                    type="button"
                    className={styles.copy}
                    data-copied={copied === item.label || undefined}
                    onClick={() => void handleCopy(item.label, item.value)}
                    aria-label={copied === item.label ? t.stream.copied(item.label) : t.stream.copy(item.label)}
                    title={copied === item.label ? t.stream.copiedTitle : t.stream.copyTitle}
                  >
                    {copied === item.label ? <CheckIcon /> : <CopyIcon />}
                  </button>
                ) : null}
              </dt>
              <dd className={item.value ? undefined : styles.soon}>{item.value || t.stream.soon}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function CopyIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden="true"
    >
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M3 8.5l3.2 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
