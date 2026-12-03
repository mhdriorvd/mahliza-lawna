import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { CvModal } from './components/CvModal';
import { EducationSection } from './components/EducationSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExperienceSection } from './components/ExperienceSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PersonalSection } from './components/PersonalSection';
import { CmsProvider, useCms } from './context/CmsContext';
import { useSmoothScroll } from './hooks/useSmoothScroll';

const CmsAdmin = lazy(() =>
  import('./components/CmsAdmin').then((module) => ({ default: module.CmsAdmin })),
);

const SECTION_IDS = ['home', 'personal', 'education', 'experience', 'gallery', 'contact'] as const;

function isAdminLocation(): boolean {
  const normalizedPath = window.location.pathname.replace(/\/+$/, '');
  return normalizedPath === '/admin' || window.location.hash === '#/admin';
}

function FullPageLoader({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen bg-[#F5F5EB] text-[#1A1F25] flex flex-col items-center justify-center p-6 text-center"
    >
      <div
        className="w-10 h-10 rounded-full border-[3px] border-[#D8DAC8] border-t-[#476208] animate-spin"
        aria-hidden="true"
      />
      <p className="mt-4 font-display font-bold text-base text-[#1A1F25]">{message}</p>
    </div>
  );
}

function PortfolioApp() {
  const { content, status, errorMessage, reloadContent } = useCms();
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(isAdminLocation);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [cvModalOpen, setCvModalOpen] = useState(false);

  const { scrollToTarget } = useSmoothScroll(!isAdminRoute && status !== 'loading');

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(isAdminLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (isAdminRoute || status === 'loading') return;

    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;
      const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
        (el): el is HTMLElement => Boolean(el),
      );
      if (elements.length === 0) return;

      const docEl = document.documentElement;
      const atBottom =
        window.innerHeight + window.scrollY >= docEl.scrollHeight - 24 && window.scrollY > 0;
      if (atBottom) {
        const lastId = elements[elements.length - 1].id;
        setActiveSection((prev) => (prev === lastId ? prev : lastId));
        return;
      }

      if (window.scrollY <= 16) {
        const firstId = elements[0].id;
        setActiveSection((prev) => (prev === firstId ? prev : firstId));
        return;
      }

      const anchorY = Math.min(260, Math.max(120, window.innerHeight * 0.32));
      let currentId = elements[0].id;

      for (const el of elements) {
        if (el.getBoundingClientRect().top <= anchorY) {
          currentId = el.id;
        } else {
          break;
        }
      }

      setActiveSection((prev) => (prev === currentId ? prev : currentId));
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [isAdminRoute, status]);

  const openAdmin = useCallback(() => {
    window.history.pushState({}, '', '/admin');
    setIsAdminRoute(true);
    window.scrollTo(0, 0);
  }, []);

  const exitAdmin = useCallback(() => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    window.scrollTo(0, 0);
  }, []);

  if (status === 'loading') {
    return (
      <FullPageLoader
        message={isAdminRoute ? 'Loading portfolio CMS...' : 'Loading portfolio content...'}
      />
    );
  }

  if (isAdminRoute) {
    return (
      <Suspense fallback={<FullPageLoader message="Loading CMS editor..." />}>
        <CmsAdmin onExit={exitAdmin} />
      </Suspense>
    );
  }

  return (
    <div className="portfolio-themed min-h-screen bg-[var(--t-canvas)] text-[var(--t-ink)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {status === 'error' && (
        <div
          role="alert"
          className="bg-[#FFF5F5] border-b border-[#9E2A2B] px-4 py-3 text-center text-xs sm:text-sm font-semibold text-[#9E2A2B]"
        >
          <span>
            Unable to load published content.json ({errorMessage}). Showing default portfolio data.
          </span>{' '}
          <button
            type="button"
            onClick={() => void reloadContent()}
            className="inline-flex items-center min-h-[44px] underline underline-offset-4 font-bold ml-2 px-2"
          >
            Retry
          </button>
        </div>
      )}

      <Navbar
        activeSection={activeSection}
        onNavigate={scrollToTarget}
        fullName={content.meta.fullName}
      />

      <main id="main-content">
        <HeroSection
          hero={content.hero}
          cvDriveUrl={content.meta.cvDriveUrl}
          cvButtonLabel={content.meta.cvButtonLabel}
          onNavigate={scrollToTarget}
          onOpenCv={() => setCvModalOpen(true)}
        />

        <PersonalSection
          personal={content.personal}
          availabilityLabel={content.meta.availabilityLabel}
          location={content.meta.location}
        />

        <EducationSection education={content.education} />

        <ExperienceSection experience={content.experience} />

        <GallerySection gallery={content.gallery} />

        <div
          data-theme-section="contact-bridge"
          className="bg-[var(--sec-bridge-bg,var(--t-surface-alt))]"
        >
          <ContactSection
            contact={content.contact}
            fullName={content.meta.fullName}
            cvDriveUrl={content.meta.cvDriveUrl}
            cvButtonLabel={content.meta.cvButtonLabel}
            onOpenCv={() => setCvModalOpen(true)}
          />
        </div>
      </main>

      <Footer
        footerTitle={content.meta.footerTitle}
        footerSubtext={content.meta.footerSubtext}
        showNavLinks={content.meta.showFooterNav}
        showAdminLink={content.meta.showFooterAdminLink}
        onNavigate={scrollToTarget}
        onOpenAdmin={openAdmin}
      />

      <CvModal
        open={cvModalOpen}
        onClose={() => setCvModalOpen(false)}
        email={content.contact.email}
        whatsappNumber={content.contact.whatsappNumber}
        fullName={content.meta.fullName}
        onOpenAdmin={openAdmin}
      />
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <CmsProvider>
        <PortfolioApp />
      </CmsProvider>
    </ErrorBoundary>
  );
}

export default App;
