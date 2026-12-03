import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { HeroHighlightCard, PortfolioContent } from '../types/cms';
import { normalizeHexColor, pickContrastColor } from '../utils/theme';
import { sanitizeHttpUrl } from '../utils/url';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  DocumentIcon,
  PortfolioIcon,
} from './Icons';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  hero: PortfolioContent['hero'];
  cvDriveUrl: string;
  cvButtonLabel: string;
  onNavigate: (selector: string) => void;
  onOpenCv: () => void;
}

export function HeroSection({
  hero,
  cvDriveUrl,
  cvButtonLabel,
  onNavigate,
  onOpenCv,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.hero-stagger', {
          y: 28,
          opacity: 0,
          duration: 0.78,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.hero-visual-reveal', {
          scale: 0.96,
          opacity: 0,
          duration: 0.95,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.hero-card-reveal', {
          y: 22,
          opacity: 0,
          duration: 0.82,
          stagger: 0.14,
          delay: 0.25,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }, section);

      return () => ctx.revert();
    });

    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
      const ctx = gsap.context(() => {
        gsap.to('.hero-photo-parallax', {
          yPercent: 7,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7,
          },
        });

        gsap.to('.hero-orbit-ring', {
          rotation: 9,
          transformOrigin: '50% 50%',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.9,
          },
        });

        gsap.to('.hero-card-top', {
          y: -26,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        });

        gsap.to('.hero-card-bottom', {
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const topCard = hero.cards[0];
  const bottomCard = hero.cards[1];
  const safeCvUrl = sanitizeHttpUrl(cvDriveUrl);
  const hasCvUrl = Boolean(safeCvUrl);

  const renderCardIconBadge = (card: HeroHighlightCard, sizeClass = 'w-9 h-9') => {
    const customBg = normalizeHexColor(card.iconBg);
    const customFg = normalizeHexColor(card.iconColor);
    const resolvedFg = customFg || (customBg ? pickContrastColor(customBg, '#1A1F25', '#FFFFFF') : '');

    return (
      <span
        className={`shrink-0 inline-flex items-center justify-center ${sizeClass} rounded-xl ${
          customBg ? '' : 'bg-[var(--t-accent)]'
        }`}
        style={{
          ...(customBg ? { backgroundColor: customBg } : {}),
          ...(resolvedFg ? { color: resolvedFg } : {}),
        }}
      >
        <PortfolioIcon
          name={card.icon}
          className={`w-5 h-5 ${resolvedFg ? '' : 'text-[var(--t-on-accent)]'}`}
        />
      </span>
    );
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      data-theme-section="hero"
      className="relative bg-[var(--sec-bg,var(--t-canvas))] overflow-x-clip pt-24 pb-14 lg:pt-0 lg:pb-0 lg:h-[min(100svh,850px)] lg:min-h-[680px] lg:max-h-[860px] lg:flex lg:items-stretch"
    >
      {/* Normalized SVG clipPath reproducing the organic curve mask flush to the right viewport edge. */}
      <svg className="absolute w-0 h-0" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="hero-organic-mask" clipPathUnits="objectBoundingBox">
            <path d="M 0.49 0 C 0.44 0.10, 0.36 0.155, 0.20 0.155 C 0.075 0.155, 0.02 0.24, 0.02 0.39 L 0.02 0.72 C 0.02 0.88, 0.115 0.99, 0.27 1 L 1.02 1 L 1.02 0 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="w-full lg:grid lg:grid-cols-12 lg:h-full">
        {/* Left editorial typography column positioned closer to the left edge like the reference mockup */}
        <div className="px-5 sm:px-8 lg:pl-10 xl:pl-14 2xl:pl-16 lg:pr-8 lg:col-span-5 flex flex-col justify-center lg:pt-20 lg:pb-10 z-10">
          <h1 className="font-display font-extrabold uppercase tracking-[-0.03em] leading-[0.94] text-[clamp(2.8rem,7.2vw,5.1rem)] lg:text-[clamp(3.15rem,5vw,5.1rem)]">
            <span className="hero-stagger block text-[var(--t-ink)]">{hero.greeting}</span>
            <span className="hero-stagger block text-[var(--t-accent-dot)]">{hero.firstName}</span>
            <span className="hero-stagger block text-[var(--t-accent-dot)]">{hero.lastName}</span>
          </h1>

          <p className="hero-stagger mt-5 sm:mt-6 max-w-[44ch] text-[1rem] sm:text-[1.06rem] leading-[1.64] text-[var(--t-muted)]">
            {hero.intro}
          </p>

          <div className="hero-stagger mt-7 sm:mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#personal"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#personal');
              }}
              className="inline-flex items-center justify-center gap-2.5 t-pill bg-[var(--t-accent)] hover:bg-[var(--t-accent-hover)] active:scale-[0.98] text-[var(--t-on-accent)] font-display font-bold text-xs sm:text-sm tracking-[0.04em] px-6 sm:px-7 min-h-[50px] transition-all duration-150 shadow-[0_8px_24px_rgba(26,31,37,0.08)]"
            >
              <span>{hero.primaryCtaLabel}</span>
              <ArrowRightIcon className="w-4 h-4 shrink-0" />
            </a>

            {hasCvUrl ? (
              <a
                href={safeCvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 t-pill bg-[var(--t-card)] hover:bg-[var(--t-surface-alt)] active:scale-[0.98] border border-[var(--t-border-strong)] text-[var(--t-ink)] font-semibold text-sm px-5 sm:px-6 min-h-[50px] transition-all duration-150"
              >
                <DocumentIcon className="w-4 h-4 shrink-0 text-[var(--t-accent-text)]" />
                <span>{cvButtonLabel}</span>
                <ArrowUpRightIcon className="w-4 h-4 shrink-0 text-[var(--t-accent-text)]" />
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenCv}
                className="inline-flex items-center justify-center gap-2 t-pill bg-[var(--t-card)] hover:bg-[var(--t-surface-alt)] active:scale-[0.98] border border-[var(--t-border-strong)] text-[var(--t-ink)] font-semibold text-sm px-5 sm:px-6 min-h-[50px] transition-all duration-150"
              >
                <DocumentIcon className="w-4 h-4 shrink-0 text-[var(--t-accent-text)]" />
                <span>{cvButtonLabel}</span>
              </button>
            )}
          </div>
        </div>

        {/* Right organic portrait canvas (full-bleed contour on desktop, sculpted frame on mobile) */}
        <div className="mt-10 lg:mt-0 px-5 sm:px-8 lg:px-0 lg:col-span-7 relative flex flex-col justify-center lg:h-full">
          <div className="hero-visual-reveal relative w-full lg:absolute lg:inset-0">
            {/* Mobile & tablet organic rounded frame */}
            <div className="hero-organic-clip relative overflow-hidden rounded-[2rem] lg:rounded-none aspect-[4/5] sm:aspect-[16/13] lg:aspect-auto lg:h-full w-full bg-[var(--t-dark)]">
              <img
                src={hero.heroImage}
                alt={hero.heroImageAlt}
                width={1336}
                height={2000}
                fetchPriority="high"
                decoding="async"
                className="hero-photo-parallax w-full h-full object-cover object-[45%_20%] lg:scale-[1.05]"
              />
              {/* Subtle vignette along bottom-left for consistent visual depth */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#111C16]/35 via-transparent to-transparent"
                aria-hidden="true"
              />
            </div>

            {/* Signature orbital curve line connecting the two floating cards on desktop */}
            <svg
              viewBox="0 0 800 760"
              fill="none"
              aria-hidden="true"
              className="hero-orbit-ring pointer-events-none hidden lg:block absolute inset-0 w-full h-full z-10"
              preserveAspectRatio="none"
            >
              <ellipse
                cx="420"
                cy="395"
                rx="325"
                ry="215"
                transform="rotate(-17 420 395)"
                stroke="rgba(255,255,255,0.82)"
                strokeWidth="1.6"
              />
            </svg>

            {/* Desktop floating glass highlight cards (strictly 2 glass elements across the entire site) */}
            {topCard && (
              <a
                href={topCard.targetSection}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(topCard.targetSection);
                }}
                className="hero-card-reveal hero-card-top hero-glass-card hidden lg:block absolute top-[17%] right-[3%] xl:right-[4%] z-20 w-[262px] t-card p-4 text-[var(--t-ink)] transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5">
                    {renderCardIconBadge(topCard, 'w-9 h-9')}
                    <span className="font-display font-bold text-[14.5px] leading-snug text-[var(--t-ink)]">
                      {topCard.title}
                    </span>
                  </div>
                  <ArrowUpRightIcon className="w-4 h-4 shrink-0 text-[var(--t-ink)] mt-0.5" />
                </div>
                <p className="mt-2 text-[13px] leading-[1.5] text-[var(--t-muted)]">
                  {topCard.description}
                </p>
              </a>
            )}

            {bottomCard && (
              <a
                href={bottomCard.targetSection}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(bottomCard.targetSection);
                }}
                className="hero-card-reveal hero-card-bottom hero-glass-card hidden lg:block absolute bottom-[6%] left-[3%] xl:left-[4%] z-20 w-[290px] t-card p-4 text-[var(--t-ink)] transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5">
                    {renderCardIconBadge(bottomCard, 'w-9 h-9')}
                    <div>
                      <span className="block font-display font-bold text-[14.5px] leading-snug text-[var(--t-ink)]">
                        {bottomCard.title}
                      </span>
                      <p className="mt-1.5 text-[13px] leading-[1.5] text-[var(--t-muted)]">
                        {bottomCard.description}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRightIcon className="w-4 h-4 shrink-0 text-[var(--t-ink)] self-end" />
                </div>
              </a>
            )}
          </div>

          {/* Mobile & tablet stacked highlight cards below photo so portrait never gets covered */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 lg:hidden">
            {hero.cards.map((card) => (
              <a
                key={card.id}
                href={card.targetSection}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(card.targetSection);
                }}
                className="t-card bg-[var(--t-card)] border border-[var(--t-border)] p-4 text-[var(--t-ink)] shadow-[0_6px_18px_rgba(26,31,37,0.06)] hover:border-[var(--t-accent-text)] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {renderCardIconBadge(card, 'w-10 h-10')}
                    <span className="font-display font-bold text-[15px] leading-snug">
                      {card.title}
                    </span>
                  </div>
                  <ArrowUpRightIcon className="w-4 h-4 shrink-0 text-[var(--t-accent-text)] mt-1" />
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--t-muted)]">
                  {card.description}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
