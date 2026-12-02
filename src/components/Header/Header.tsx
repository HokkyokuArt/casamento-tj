import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n';
import { LanguageSwitch } from '../LanguageSwitch/LanguageSwitch';
import { Navigation } from '../Navigation/Navigation';
import styles from './Header.module.css';

export function Header() {
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={styles.header} data-scrolled={scrolled}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.monogram} aria-label={t.nav.homeAria}>
          T<span className={styles.amp}>&amp;</span>J
        </Link>
        <div className={styles.actions}>
          <span className={styles.lang}>
            <LanguageSwitch />
          </span>
          <Navigation />
        </div>
      </div>
    </header>
  );
}
