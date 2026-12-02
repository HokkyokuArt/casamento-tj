import { useEffect, useState } from 'react';
import { useI18n } from '../../i18n';
import styles from './ConfirmButton.module.css';

interface ConfirmButtonProps {
  label: string;
  confirmLabel: string;
  busyLabel: string;
  busy: boolean;
  onConfirm: () => void;
  /** Visual sobre fundo escuro (visualizador) ou claro (página de envio). */
  tone?: 'light' | 'dark';
  /** Texto para leitores de tela, quando o rótulo visível é curto. */
  ariaLabel?: string;
}

const CONFIRM_TIMEOUT_MS = 5000;

/** Botão de ação destrutiva em dois toques: "Remover" → "Confirmar remoção". */
export function ConfirmButton({
  label,
  confirmLabel,
  busyLabel,
  busy,
  onConfirm,
  tone = 'light',
  ariaLabel,
}: ConfirmButtonProps) {
  const { t } = useI18n();
  const [confirming, setConfirming] = useState(false);

  // Volta ao estado inicial se a pessoa não confirmar
  useEffect(() => {
    if (!confirming) return;
    const timer = window.setTimeout(() => setConfirming(false), CONFIRM_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [confirming]);

  const handleClick = () => {
    if (busy) return;
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    onConfirm();
  };

  return (
    <span className={styles.wrap} data-tone={tone}>
      <button
        type="button"
        className={styles.button}
        data-confirming={confirming}
        onClick={handleClick}
        disabled={busy}
        aria-label={confirming || busy ? undefined : ariaLabel}
      >
        {busy ? busyLabel : confirming ? confirmLabel : label}
      </button>
      {confirming && (
        <button type="button" className={styles.cancel} onClick={() => setConfirming(false)}>
          {t.common.cancel}
        </button>
      )}
    </span>
  );
}
