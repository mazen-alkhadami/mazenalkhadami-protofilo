import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { AmbientBackground } from './components/AmbientBackground';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ScrollProgress } from './components/ScrollProgress';
import { StartProjectModal } from './components/StartProjectModal';
import { BackToTop } from './components/ui/BackToTop';
import { CommandPalette } from './components/ui/CommandPalette';
import { CustomCursor } from './components/ui/CustomCursor';
import { MagneticButton } from './components/ui/MagneticButton';
import { Preloader } from './components/ui/Preloader';
import type { LegalDocId } from './data/legalData';
import { PortfolioDataProvider, usePortfolioData } from './context/PortfolioDataContext';
import {
  type NavLinkId,
  type PageRouteId,
} from './data/portfolio';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { ProjectsPage } from './pages/ProjectsPage';

const LazyAdminApp = lazy(() => import('./admin/AdminApp'));

interface RouteState {
  route: PageRouteId;
  worksFocus: 'design' | 'dev';
}

function parseHashState(): RouteState {
  const hash = window.location.hash;
  if (hash === '#/works#dev' || hash === '#/projects') {
    return { route: 'works', worksFocus: 'dev' };
  }
  const clean = hash.replace(/^#\/?/, '').split('#')[0]?.trim();
  switch (clean) {
    case 'works':
      return { route: 'works', worksFocus: 'design' };
    case 'about':
      return { route: 'about', worksFocus: 'design' };
    case 'contact':
      return { route: 'contact', worksFocus: 'design' };
    case 'privacy':
      return { route: 'privacy', worksFocus: 'design' };
    case 'terms':
      return { route: 'terms', worksFocus: 'design' };
    case 'refund':
      return { route: 'refund', worksFocus: 'design' };
    default:
      return { route: 'home', worksFocus: 'design' };
  }
}

export function App() {
  const reduceMotion = useReducedMotion();
  const [routeState, setRouteState] = useState<RouteState>(parseHashState);
  const [scrollNonce, setScrollNonce] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDomainId, setModalDomainId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRouteState(parseHashState());
      setScrollNonce((n) => n + 1);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback(
    (route: PageRouteId, focusSection?: 'design' | 'dev') => {
      const nextFocus: 'design' | 'dev' =
        route === 'works' ? (focusSection ?? 'design') : 'design';

      const targetHash =
        route === 'works' && nextFocus === 'dev'
          ? '#/works#dev'
          : `#/${route}`;

      setRouteState({ route, worksFocus: nextFocus });
      setScrollNonce((n) => n + 1);

      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }

      if (!(route === 'works' && nextFocus === 'dev')) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [],
  );

  const handleStartProject = useCallback((serviceId?: string) => {
    setModalDomainId(serviceId ?? null);
    setModalOpen(true);
  }, []);

  const activeNavKey: NavLinkId =
    routeState.route === 'works'
      ? routeState.worksFocus === 'dev'
        ? 'dev-projects'
        : 'works'
      : routeState.route === 'about' ||
          routeState.route === 'contact' ||
          routeState.route === 'home'
        ? routeState.route
        : 'home';

  const isLegalRoute =
    routeState.route === 'privacy' ||
    routeState.route === 'terms' ||
    routeState.route === 'refund';

  const isAdminPath =
    typeof window !== 'undefined' &&
    window.location.pathname.startsWith('/admin');

  if (isAdminPath) {
    return (
      <Suspense
        fallback={
          <div
            dir="rtl"
            className="flex min-h-screen items-center justify-center bg-[#101820] text-sm font-bold text-[#42D6B0]"
          >
            جاري تحميل الاستوديو...
          </div>
        }
      >
        <LazyAdminApp />
      </Suspense>
    );
  }

  return (
    <PortfolioDataProvider>
      <PublicShell
        activeNavKey={activeNavKey}
        routeState={routeState}
        scrollNonce={scrollNonce}
        modalOpen={modalOpen}
        modalDomainId={modalDomainId}
        commandOpen={commandOpen}
        reduceMotion={reduceMotion}
        isLegalRoute={isLegalRoute}
        setCommandOpen={setCommandOpen}
        setModalOpen={setModalOpen}
        navigate={navigate}
        handleStartProject={handleStartProject}
      />
    </PortfolioDataProvider>
  );
}

interface PublicShellProps {
  activeNavKey: NavLinkId;
  routeState: RouteState;
  scrollNonce: number;
  modalOpen: boolean;
  modalDomainId: string | null;
  commandOpen: boolean;
  reduceMotion: boolean | null;
  isLegalRoute: boolean;
  setCommandOpen: (v: boolean) => void;
  setModalOpen: (v: boolean) => void;
  navigate: (route: PageRouteId, focusSection?: 'design' | 'dev') => void;
  handleStartProject: (serviceId?: string) => void;
}

function PublicShell({
  activeNavKey,
  routeState,
  scrollNonce,
  modalOpen,
  modalDomainId,
  commandOpen,
  reduceMotion,
  isLegalRoute,
  setCommandOpen,
  setModalOpen,
  navigate,
  handleStartProject,
}: PublicShellProps) {
  const { contactConfig } = usePortfolioData();

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-canvas text-ink">
      <CustomCursor />
      <Preloader />
      <ScrollProgress />
      <AmbientBackground />

      <Navbar
        activeNavKey={activeNavKey}
        onNavigate={navigate}
        onStartProject={handleStartProject}
        onOpenCommandPalette={() => setCommandOpen(true)}
      />

      <main className="relative z-10 flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={routeState.route}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {routeState.route === 'home' && (
              <HomePage
                onNavigate={navigate}
                onStartProject={handleStartProject}
              />
            )}
            {routeState.route === 'works' && (
              <ProjectsPage
                focusSection={routeState.worksFocus}
                scrollNonce={scrollNonce}
                onStartProject={handleStartProject}
              />
            )}
            {routeState.route === 'about' && (
              <AboutPage
                onNavigate={navigate}
                onStartProject={handleStartProject}
              />
            )}
            {routeState.route === 'contact' && (
              <ContactPage onStartProject={handleStartProject} />
            )}
            {isLegalRoute && (
              <LegalPage
                activeLegal={routeState.route as LegalDocId}
                onSelectLegal={(doc) => navigate(doc)}
                onBackHome={() => navigate('home')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigate} />

      <StartProjectModal
        isOpen={modalOpen}
        initialDomainId={modalDomainId}
        onClose={() => setModalOpen(false)}
      />

      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={navigate}
        onStartProject={handleStartProject}
      />

      <BackToTop />

      {/* Floating WhatsApp Quick-Action Button strictly in brand palette */}
      <div className="fixed bottom-5 end-4 z-40 sm:end-6">
        <MagneticButton>
          <a
            href={`https://wa.me/${contactConfig.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#42D6B0]/50 bg-[#101820] text-[#42D6B0] shadow-emerald-glow transition-transform duration-200 hover:scale-105 dark:bg-[#42D6B0] dark:text-[#101820]"
          >
            <MessageCircle className="h-6 w-6" />
          </a>
        </MagneticButton>
      </div>
    </div>
  );
}

export default App;
