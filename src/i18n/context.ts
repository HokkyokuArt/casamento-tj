import { createContext, useContext } from 'react';
import { ja } from './ja';
import { pt, type Dictionary } from './pt';

/**
 * Idiomas do site: português (padrão) e japonês.
 *
 * Idioma inicial:
 *   1. `?lang=ja` ou `?lang=pt` no endereço (bom para mandar o link à família no Japão);
 *   2. senão, a última escolha da pessoa neste navegador;
 *   3. senão, o idioma do aparelho (celular em japonês → site em japonês);
 *   4. senão, português.
 * A escolha fica guardada no navegador (localStorage, só o código 'pt' ou 'ja': exceção
 * aprovada pelos noivos, como os códigos de remoção). Sem armazenamento, vale só na visita.
 */
export type Lang = 'pt' | 'ja';

export const DICTIONARIES: Record<Lang, Dictionary> = { pt, ja };
export const LOCALES: Record<Lang, string> = { pt: 'pt-BR', ja: 'ja-JP' };

const STORAGE_KEY = 'casamento:idioma';

function isLang(value: unknown): value is Lang {
  return value === 'pt' || value === 'ja';
}

function readStoredLang(): Lang | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return isLang(value) ? value : null;
  } catch {
    return null;
  }
}

function storeLang(lang: Lang) {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Sem armazenamento (navegação anônima etc.): a escolha vale só nesta visita.
  }
}

function detectInitialLang(): Lang {
  const param = new URLSearchParams(window.location.search).get('lang');
  if (isLang(param)) {
    storeLang(param); // o link com ?lang= também vira a escolha guardada
    return param;
  }
  return readStoredLang() ?? (navigator.language?.toLowerCase().startsWith('ja') ? 'ja' : 'pt');
}

// Idioma atual também fora do React (mensagens de erro geradas em serviços e utilitários)
let currentLang: Lang = detectInitialLang();

export function getCurrentLang(): Lang {
  return currentLang;
}

export function setCurrentLang(lang: Lang) {
  currentLang = lang;
  storeLang(lang);
}

/** Textos fora de componentes (ex.: mensagens de erro), no idioma atual. */
export function getDictionary(): Dictionary {
  return DICTIONARIES[currentLang];
}

export interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Textos da interface no idioma atual. */
  t: Dictionary;
  /** Locale para datas e números: 'pt-BR' ou 'ja-JP'. */
  locale: string;
}

export const I18nContext = createContext<I18nValue | null>(null);

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n precisa estar dentro de <LanguageProvider>.');
  return value;
}
