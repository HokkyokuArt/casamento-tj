import { useI18n } from '../../i18n';
import styles from './LanguageSwitch.module.css';

/**
 * Switch de idioma com as bandeiras do Brasil e do Japão.
 * O botão redondo desliza até o idioma ativo e mostra a bandeira dele; um toque troca o idioma.
 * Bandeiras em SVG (emojis de bandeira não aparecem no Windows).
 */
export function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();
  const isJa = lang === 'ja';
  const next = isJa ? 'pt' : 'ja';

  return (
    <button
      type="button"
      role="switch"
      className={styles.switch}
      data-lang={lang}
      aria-checked={isJa}
      aria-label={`${t.language.label}: ${t.language.names[lang]}. ${t.language.switchTo(t.language.names[next])}`}
      title={t.language.switchTo(t.language.names[next])}
      onClick={() => setLang(next)}
    >
      {/* bandeiras ao fundo, nas duas pontas da cápsula */}
      <span className={styles.ghost} data-side="pt" aria-hidden="true">
        <BrazilFlag />
      </span>
      <span className={styles.ghost} data-side="ja" aria-hidden="true">
        <JapanFlag />
      </span>
      {/* botão que desliza: mostra a bandeira do idioma ativo */}
      <span className={styles.thumb} aria-hidden="true">
        {isJa ? <JapanFlag /> : <BrazilFlag />}
      </span>
    </button>
  );
}

/** Bandeira do Brasil em círculo (simplificada para tamanho pequeno). */
function BrazilFlag() {
  return (
    <svg viewBox="0 0 20 20" className={styles.flag}>
      <circle cx="10" cy="10" r="10" fill="#229e45" />
      <path d="M10 3.2 17.4 10 10 16.8 2.6 10Z" fill="#f8d12f" />
      <circle cx="10" cy="10" r="3.9" fill="#2b4f9e" />
      <path d="M6.3 9.1c2.5-.5 5.1-.1 7.4 1.1" stroke="#fff" strokeWidth="0.75" fill="none" />
    </svg>
  );
}

/** Bandeira do Japão em círculo. */
function JapanFlag() {
  return (
    <svg viewBox="0 0 20 20" className={styles.flag}>
      <circle cx="10" cy="10" r="9.5" fill="#fff" stroke="#3a2b22" strokeOpacity="0.12" />
      <circle cx="10" cy="10" r="4.6" fill="#bc002d" />
    </svg>
  );
}
