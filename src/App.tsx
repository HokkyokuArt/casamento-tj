import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Header } from './components/Header/Header';
import { Footer } from './components/Footer/Footer';
import { useI18n } from './i18n';

/** Layout comum a todas as páginas. */
export default function App() {
  const { t } = useI18n();
  return (
    <>
      <a className="skip-link" href="#conteudo">
        {t.nav.skip}
      </a>
      <Header />
      <main id="conteudo">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </>
  );
}
