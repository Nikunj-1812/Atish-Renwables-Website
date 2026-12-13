import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { pageMotion } from './utils/motion';
import { useEffect, useState, Suspense, lazy } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import CTA from './components/CTA';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';
import ScrollToTop from './components/ScrollToTop';
import SeoHead from './components/SeoHead';
import Loader from './components/Loader';
import introLogo from './assets/mainlogo.webp';

const pages = {
  '/': () => import('./pages/Home'),
  '/services': () => import('./pages/Services'),
  '/projects': () => import('./pages/Projects'),
  '/calculator': () => import('./pages/Calculator'),
  '/contact': () => import('./pages/Contact'),
  '/about': () => import('./pages/About'),
  '/privacy-policy': () => import('./pages/PrivacyPolicy'),
  '/terms-and-conditions': () => import('./pages/TermsAndConditions'),
  '/disclaimer': () => import('./pages/Disclaimer'),
};

const Home = lazy(pages['/']);
const Services = lazy(pages['/services']);
const Projects = lazy(pages['/projects']);
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const CalculatorPage = lazy(pages['/calculator']);
const Contact = lazy(pages['/contact']);
const About = lazy(pages['/about']);
const PrivacyPolicy = lazy(pages['/privacy-policy']);
const TermsAndConditions = lazy(pages['/terms-and-conditions']);
const Disclaimer = lazy(pages['/disclaimer']);
const NotFound = lazy(() => import('./pages/NotFound'));

export const prefetchRoute = (path) => {
  if (pages[path]) {
    pages[path]();
  }
};

function Layout() {
  const location = useLocation();
  const [showIntro, setShowIntro] = useState(() => {
    try {
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      if (reducedMotion) return false;
      return !sessionStorage.getItem('atish_intro_seen');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!showIntro) return undefined;
    const timer = window.setTimeout(() => {
      setShowIntro(false);
      try {
        sessionStorage.setItem('atish_intro_seen', '1');
      } catch {
        // ignore sessionStorage errors
      }
    }, 950);
    return () => window.clearTimeout(timer);
  }, [showIntro]);

  useEffect(() => {
    if (showIntro) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
    return undefined;
  }, [showIntro]);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <SeoHead />
      <ScrollToTop />
      <AnimatePresence>
        {showIntro ? (
          <motion.div
            className="intro-overlay"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35, ease: 'easeInOut' } }}
            aria-hidden="true"
          >
            <motion.div
              className="intro-overlay__ring"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: [0.6, 1.35], opacity: [0.22, 0] }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />

            <motion.img
              src={introLogo}
              alt="Atish Renewables"
              className="intro-overlay__logo"
              initial={{ opacity: 0, scale: 0.92, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="app-main-wrapper" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <AnimatePresence mode="wait">
          <motion.main
            id="main-content"
            key={location.pathname}
            initial={pageMotion.initial}
            animate={pageMotion.animate}
            exit={pageMotion.exit}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
            style={{ flex: 1 }}
          >
            <Suspense fallback={<Loader fullPage label="Loading..." />}>
              <Outlet />
            </Suspense>
          </motion.main>
        </AnimatePresence>
        {location.pathname !== '/contact' && <CTA />}
        <Footer />
        <Chatbot />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:projectId" element={<ProjectDetail />} />
          <Route path="/calculator" element={<CalculatorPage />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="/disclaimer" element={<Disclaimer />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </MotionConfig>
  );
}
