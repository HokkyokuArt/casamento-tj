import { useRef } from 'react';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { PageHeading } from '../../components/PageHeading/PageHeading';
import { Guests } from './sections/Guests';
import { Location } from './sections/Location';
import { Schedule } from './sections/Schedule';
import styles from './DayPage.module.css';

/** Atalhos para as partes da página (âncoras das seções). */
const SHORTCUTS = [
  { href: '#programacao', label: 'Programação' },
  { href: '#localizacao', label: 'Localização' },
  { href: '#convidados', label: 'Para os convidados' },
];

/** Página "O grande dia": tudo o que o convidado precisa saber sobre o casamento. */
export function DayPage() {
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  return (
    <div ref={scope}>
      <title>O grande dia · Tiemi & Jean</title>

      <div className="container">
        <PageHeading
          index="02"
          eyebrow="O grande dia"
          title={
            <>
              Tudo sobre o <em>grande dia</em>
            </>
          }
          lead="Programação, localização e alguns detalhes para você aproveitar o dia com a gente."
        />

        <nav className={styles.shortcuts} aria-label="Partes desta página" data-animate="fade">
          {SHORTCUTS.map((item) => (
            <a key={item.href} href={item.href} className={styles.shortcut}>
              {item.label}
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
