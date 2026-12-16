import React, { Suspense, lazy, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Seo from './components/Seo';
import { ThemeProvider } from './components/ThemeContext';
import { ContentProvider, useContentControls } from './content/ContentContext';
import { Link } from 'react-router-dom';
import { prefersReducedMotion } from './lib/motion';
import { ADMIN_PATH } from './lib/config';
import Home from './pages/Home';

// Seul ScrollTrigger est utilisé (SplitText était importé via "gsap/all" sans être utilisé)
gsap.registerPlugin(ScrollTrigger);

// Pages secondaires chargées à la demande : le visiteur de l'accueil ne les télécharge pas
const Contact = lazy(() => import('./pages/Contact'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Admin = lazy(() => import('./admin/Admin'));


const ScrollToHash = () => {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
    if (hash) {
      // laisse le temps à une page chargée à la demande de s'afficher
      const t = setTimeout(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior });
        ScrollTrigger.refresh();
      }, 60);
      return () => clearTimeout(t);
    }
    window.scrollTo({ top: 0, behavior });
  }, [hash, pathname]);

  return null;
};

/** Bandeau affiché uniquement pendant un aperçu lancé depuis le back-office */
const PreviewBanner = () => {
  const { preview } = useContentControls();
  if (!preview) return null;
  return (
    <div role="status" className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[95] flex items-center gap-3 rounded-full bg-[#0F172A] px-5 py-3 text-sm text-white shadow-2xl ring-2 ring-[#FFC107]">
      <span>Aperçu — non publié</span>
      <Link to={ADMIN_PATH} className="rounded-full bg-[#FFC107] px-3 py-1 font-semibold text-[#0F172A]">Revenir à l’édition</Link>
    </div>
  );
};

const PageFallback = () => <div className="min-h-screen" aria-busy="true" />;

const PublicLayout = ({ children }) => (
  <div className="min-h-screen">
    <a href="#contenu" className="skip-link">Aller au contenu</a>
    <Navbar />
    <div id="contenu">{children}</div>
    <ScrollToTop />
    <Footer />
    <PreviewBanner />
  </div>
);

const App = () => {
  return (
    <ThemeProvider>
      <ContentProvider>
        <BrowserRouter>
          <ScrollToHash />
          <Seo />
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path={`${ADMIN_PATH}/*`} element={<Admin />} />
              <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
              <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
              <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ContentProvider>
    </ThemeProvider>
  );
};

export default App;
