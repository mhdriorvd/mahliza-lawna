import { useCallback, useEffect, useState } from 'react';
import { CmsAdmin } from './components/CmsAdmin';
import { ContactSection } from './components/ContactSection';
import { CvModal } from './components/CvModal';
import { EducationSection } from './components/EducationSection';
import { ExperienceSection } from './components/ExperienceSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PersonalSection } from './components/PersonalSection';
import { CmsProvider, useCms } from './context/CmsContext';
import { useSmoothScroll } from './hooks/useSmoothScroll';

const SECTION_IDS = ['home', 'personal', 'education', 'experience', 'gallery', 'contact'] as const;

function isAdminLocation(): boolean {
  return window.location.pathname === '/admin' || window.location.hash === '#/admin';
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

    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: [0.1, 0.3, 0.55] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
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

  if (isAdminRoute) {
    return <CmsAdmin onExit={exitAdmin} />;
  }

  if (status === 'loading') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="min-h-screen bg-[#F5F5EB] text-[#1A1F25] flex flex-col items-center justify-center p-6 text-center"
      >
        <div
          className="w-10 h-10 rounded-full border-[3px] border-[#D8DAC8] border-t-[#6E9210] animate-spin"
          aria-hidden="true"
        />
        <p className="mt-4 font-display font-bold text-base text-[#1A1F25]">
          Loading portfolio content...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5EB] text-[#1A1F25]">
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
            className="underline underline-offset-4 font-bold ml-2"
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

        <div className="bg-[#ECECE0]">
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
        fullName={content.meta.fullName}
        credentials={content.meta.credentials}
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
    <CmsProvider>
      <PortfolioApp />
    </CmsProvider>
  );
}

export default App;
