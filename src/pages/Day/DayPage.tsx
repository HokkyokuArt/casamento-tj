import { useRef } from 'react';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { PageHeading } from '../../components/PageHeading/PageHeading';
import { useI18n } from '../../i18n';
import { Guests } from './sections/Guests';
import { Location } from './sections/Location';
import { Schedule } from './sections/Schedule';
import styles from './DayPage.module.css';

/** Atalhos para as partes da página (âncoras das seções). */
const SHORTCUTS = [
  { href: '#programacao', key: 'schedule' },
  { href: '#localizacao', key: 'location' },
  { href: '#convidados', key: 'guests' },
] as const;

/** Página "O grande dia": tudo o que o convidado precisa saber sobre o casamento. */
export function DayPage() {
  const { t } = useI18n();
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  return (
    <div ref={scope}>
      <title>{t.meta.pageTitle(t.day.title)}</title>

      <div className="container">
        <PageHeading
          index="02"
          eyebrow={t.day.eyebrow}
          title={
            <>
              {t.day.heading.before}
              <em>{t.day.heading.accent}</em>
            </>
          }
          lead={t.day.lead}
        />

        <nav className={styles.shortcuts} aria-label={t.day.shortcutsAria} data-animate="fade">
          {SHORTCUTS.map((item) => (
            <a key={item.href} href={item.href} className={styles.shortcut}>
              {t.day.shortcuts[item.key]}
              <span aria-hidden="true">↓</span>
            </a>
          ))}
        </nav>
      </div>

      <Schedule />
      <Location />
      <Guests />
    </div>
  );
}
