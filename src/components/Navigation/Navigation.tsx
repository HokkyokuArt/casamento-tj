import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { EASE_EDITORIAL, gsap, prefersReducedMotion, useGSAP } from '../../animations/gsap';
import { config } from '../../config';
import { useI18n } from '../../i18n';
import { formatDottedDate } from '../../utils/format';
import styles from './Navigation.module.css';

const LINKS = [
  { to: '/', key: 'home', end: true },
  { to: '/nossa-historia', key: 'story' },
  { to: '/o-grande-dia', key: 'day' },
  { to: '/transmissao', key: 'stream' },
  { to: '/galeria', key: 'gallery' },
  { to: '/upload', key: 'upload' },
  { to: '/pix', key: 'pix' },
] as const;

/** Largura a partir da qual aparece o menu completo (igual à do CSS). */
const DESKTOP_MENU_QUERY = '(min-width: 72rem)';

export function Navigation() {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  // Linha do tempo do menu mobile: criada uma vez, tocada/revertida ao abrir/fechar.
  useGSAP(
    () => {
      timelineRef.current = gsap
        .timeline({ paused: true })
        .fromTo(panelRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power2.out' })
        .from(
          '[data-nav-item]',
          { yPercent: 50, autoAlpha: 0, duration: 0.7, stagger: 0.06, ease: EASE_EDITORIAL },
          '-=0.1',
        );
    },
    { scope: panelRef },
  );

  useEffect(() => {
    const timeline = timelineRef.current;
    if (timeline) {
      if (prefersReducedMotion()) timeline.progress(open ? 1 : 0).pause();
      else if (open) timeline.timeScale(1).play();
      else timeline.timeScale(1.6).reverse();
    }

    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // Se a janela for alargada com o menu aberto, fecha (senão a página ficaria sem rolagem)
  useEffect(() => {
    const media = window.matchMedia(DESKTOP_MENU_QUERY);
    const onChange = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const close = () => setOpen(false);

  return (
    <nav aria-label={t.nav.ariaLabel}>
      {/* Desktop / tablet */}
      <ul className={styles.inline}>
        {LINKS.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to} end={'end' in link} className={styles.inlineLink}>
              {t.nav[link.key]}
            </NavLink>
          </li>
        ))}
      </ul>

      {/* Celular */}
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="menu-mobile"
        onClick={() => setOpen((value) => !value)}
      >
        <span className={styles.toggleLabel}>{open ? t.nav.close : t.nav.menu}</span>
        <span className={styles.toggleIcon} data-open={open} aria-hidden="true" />
      </button>

      <div id="menu-mobile" ref={panelRef} className={styles.panel} inert={!open}>
        <ol className={styles.panelList}>
          {LINKS.map((link, index) => (
            <li key={link.to} data-nav-item>
              <NavLink to={link.to} end={'end' in link} className={styles.panelLink} onClick={close}>
                <span className={styles.panelIndex}>{String(index + 1).padStart(2, '0')}</span>
                {t.nav[link.key]}
              </NavLink>
            </li>
          ))}
        </ol>
        <p className={styles.panelFooter} data-nav-item>
          Tiemi <span className="names-accent">&amp;</span> Jean · {formatDottedDate(config.weddingDate, locale)}
        </p>
      </div>
    </nav>
  );
}
