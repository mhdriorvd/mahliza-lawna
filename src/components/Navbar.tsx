import { useEffect, useRef, useState } from 'react';
import { ArrowRightIcon, CloseIcon } from './Icons';

interface NavbarProps {
  activeSection: string;
  onNavigate: (selector: string) => void;
  fullName: string;
}

const NAV_ITEMS = [
  { id: 'home', label: 'HOME', href: '#home' },
  { id: 'personal', label: 'PERSONAL', href: '#personal' },
  { id: 'education', label: 'EDUCATION', href: '#education' },
  { id: 'experience', label: 'EXPERIENCE', href: '#experience' },
  { id: 'gallery', label: 'GALLERY', href: '#gallery' },
  { id: 'contact', label: 'CONTACT', href: '#contact' },
] as const;

export function Navbar({ activeSection, onNavigate, fullName }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    setMenuOpen(false);
    onNavigate(href);
  };

  return (
    <header
      ref={headerRef}
      data-theme-section="navbar"
      className="fixed inset-x-0 top-0 z-50 pointer-events-none"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 pt-4 lg:pt-6">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, '#home')}
            className="pointer-events-auto lg:hidden inline-flex items-center t-pill bg-[var(--sec-bg,var(--t-card))] px-4 min-h-[44px] border border-[var(--t-border)] shadow-[0_6px_20px_rgba(26,31,37,0.08)] text-[var(--t-ink)] font-display font-extrabold text-xs sm:text-sm tracking-tight whitespace-nowrap shrink-0"
          >
            <span>{fullName.split(' ').slice(0, 2).join(' ')}</span>
          </a>

          <div className="hidden lg:block lg:w-[148px]" aria-hidden="true" />

          <nav
            aria-label="Primary navigation"
            className={`pointer-events-auto hidden lg:flex items-center gap-1 t-pill bg-[var(--sec-bg,var(--t-card))] px-2.5 py-1.5 border transition-shadow duration-200 ${
              scrolled
                ? 'border-[var(--t-border-strong)] shadow-[0_12px_32px_rgba(26,31,37,0.12)]'
                : 'border-[var(--t-border)] shadow-[0_8px_24px_rgba(26,31,37,0.08)]'
            }`}
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center justify-center t-pill px-4 xl:px-5 min-h-[44px] text-[13px] font-semibold tracking-[0.04em] transition-colors duration-150 whitespace-nowrap ${
                    isActive
                      ? 'bg-[var(--t-accent-soft)] text-[var(--t-on-accent-soft)]'
                      : 'text-[var(--t-ink)] hover:bg-[var(--t-canvas-soft)] active:bg-[var(--t-surface-alt)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, '#contact')}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 t-pill bg-[var(--t-accent)] hover:bg-[var(--t-accent-hover)] active:scale-[0.98] text-[var(--t-on-accent)] font-display font-bold text-xs sm:text-[13px] tracking-[0.04em] px-3.5 sm:px-6 min-h-[44px] sm:min-h-[48px] shadow-[0_8px_22px_rgba(22,36,28,0.14)] transition-all duration-150 whitespace-nowrap"
            >
              <span>HIRE ME</span>
              <ArrowRightIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            </a>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              className="lg:hidden inline-flex items-center justify-center gap-1.5 t-pill bg-[var(--sec-bg,var(--t-card))] hover:bg-[var(--t-canvas-soft)] active:bg-[var(--t-surface-alt)] border border-[var(--t-border)] text-[var(--t-ink)] font-semibold text-xs sm:text-sm px-3.5 sm:px-4 min-h-[44px] shadow-[0_6px_20px_rgba(26,31,37,0.08)] transition-colors whitespace-nowrap"
            >
              {menuOpen ? (
                <>
                  <CloseIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Close</span>
                </>
              ) : (
                <span>Menu</span>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="pointer-events-auto lg:hidden mt-3 t-card bg-[var(--sec-bg,var(--t-card))] border border-[var(--t-border)] p-3 shadow-[0_20px_48px_rgba(26,31,37,0.16)]"
          >
            <ul className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center justify-between rounded-xl px-4 min-h-[46px] text-sm font-semibold tracking-[0.03em] transition-colors ${
                        isActive
                          ? 'bg-[var(--t-accent-soft)] text-[var(--t-on-accent-soft)]'
                          : 'text-[var(--t-ink)] hover:bg-[var(--t-canvas-soft)] active:bg-[var(--t-surface-alt)]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="text-xs font-medium text-[var(--t-accent-text)]">
                          Current
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
