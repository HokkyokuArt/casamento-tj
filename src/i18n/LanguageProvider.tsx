import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DICTIONARIES, getCurrentLang, I18nContext, LOCALES, setCurrentLang, type Lang } from './context';

/** Guarda o idioma escolhido e entrega os textos para o site inteiro. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(getCurrentLang);

  const setLang = useCallback((next: Lang) => {
    setCurrentLang(next);
    setLangState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'ja' ? 'ja' : 'pt-BR';
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t: DICTIONARIES[lang], locale: LOCALES[lang] }), [lang, setLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
