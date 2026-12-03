import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PortfolioContent } from '../types/cms';
import { resolveLogoFrameClasses } from '../utils/logoStyle';
import { sanitizeImageSrc } from '../utils/url';
import { GraduationCapIcon } from './Icons';
import { MotionCard } from './MotionCard';

gsap.registerPlugin(ScrollTrigger);

interface EducationSectionProps {
  education: PortfolioContent['education'];
}

export function EducationSection({ education }: EducationSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.edu-header-reveal', {
          y: 26,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            once: true,
          },
        });

        gsap.from('.edu-card-reveal', {
          y: 36,
          opacity: 0,
          duration: 0.8,
          stagger: 0.16,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.edu-cards-wrap',
            start: 'top 82%',
            once: true,
          },
        });
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="education"
      ref={sectionRef}
      data-theme-section="education"
      className="bg-[var(--sec-bg,var(--t-surface-alt))] py-16 sm:py-22 lg:py-28 border-y border-[var(--t-border)]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <p className="edu-header-reveal font-display font-bold text-xs tracking-[0.14em] uppercase text-[var(--t-accent-text)]">
          02 / {education.sectionLabel}
        </p>
        <div className="mx-auto mt-3 max-w-4xl text-center">
          <h2 className="edu-header-reveal whitespace-pre-line font-display font-extrabold tracking-[-0.025em] leading-[1.1] text-[clamp(1.9rem,4vw,3.05rem)] text-[var(--t-ink)]">
            {education.heading}
          </h2>
          <p className="edu-header-reveal mx-auto mt-4 max-w-3xl whitespace-pre-line text-[15.5px] leading-[1.7] text-[var(--t-muted)] text-justify [text-align-last:center]">
            {education.intro}
          </p>
        </div>

        {education.items.length === 0 ? (
          <div className="mt-10 t-card bg-[var(--t-card)] border border-[var(--t-border)] p-8 text-center">
            <p className="font-display font-bold text-lg text-[var(--t-ink)]">
              No education entries published yet.
            </p>
            <p className="mt-2 text-sm text-[var(--t-muted)]">
              Add degrees or academic programs through the CMS admin panel.
            </p>
          </div>
        ) : (
          <div className="edu-cards-wrap mt-10 lg:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {education.items.map((item) => {
              const isDarkCard = item.status !== 'Current';
              const safeLogo = sanitizeImageSrc(item.logo ?? '');
              const logoFrame = resolveLogoFrameClasses(item.logoStyle, {
                context: 'education',
                isDarkCard,
              });

              return (
                <div
                  key={item.id}
                  className={`edu-card-reveal ${
                    education.items.length === 1 ? 'lg:col-span-12' : 'lg:col-span-6'
                  }`}
                >
                  <MotionCard
                    intensity={4}
                    className={`h-full t-card p-6 sm:p-8 lg:p-9 flex flex-col justify-between transition-shadow duration-200 ${
                      isDarkCard
                        ? 'on-dark bg-[var(--t-dark)] text-[var(--t-on-dark)] shadow-[0_18px_42px_rgba(22,36,28,0.18)]'
                        : 'bg-[var(--t-card)] text-[var(--t-ink)] border border-[var(--t-border)] shadow-[0_10px_28px_rgba(26,31,37,0.06)]'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span
                          className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-display font-bold tracking-[0.04em] uppercase ${
                            isDarkCard
                              ? 'bg-[var(--t-accent)] text-[var(--t-on-accent)]'
                              : 'bg-[var(--t-accent-soft)] text-[var(--t-on-accent-soft)]'
                          }`}
                        >
                          <GraduationCapIcon className="w-4 h-4" />
                          <span>{item.status}</span>
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            isDarkCard ? 'text-[var(--t-on-dark-muted)]' : 'text-[var(--t-muted)]'
                          }`}
                        >
                          {item.period}
                        </span>
                      </div>

                      <div className="mt-6 flex items-center gap-3.5 sm:gap-4">
                        {safeLogo && (
                          <div className={logoFrame.containerClass}>
                            <img
                              src={safeLogo}
                              alt={`${item.institution} logo`}
                              width={56}
                              height={56}
                              loading="lazy"
                              decoding="async"
                              className={logoFrame.mediaClass}
                              style={logoFrame.mediaStyle}
                            />
                          </div>
                        )}
                        <h3
                          className={`font-display font-extrabold text-2xl sm:text-[1.75rem] leading-tight ${
                            isDarkCard ? 'text-[var(--t-on-dark)]' : 'text-[var(--t-ink)]'
                          }`}
                        >
                          {item.institution}
                        </h3>
                      </div>

                      <p
                        className={`mt-2 font-display font-bold text-base sm:text-lg ${
                          isDarkCard ? 'text-[var(--t-accent)]' : 'text-[var(--t-accent-text)]'
                        }`}
                      >
                        {item.degree}
                      </p>

                      {item.faculty && (
                        <p
                          className={`mt-1 text-sm ${
                            isDarkCard ? 'text-[var(--t-on-dark-muted)]' : 'text-[var(--t-muted)]'
                          }`}
                        >
                          {item.faculty}
                        </p>
                      )}

                      <p
                        className={`mt-5 text-[15px] leading-[1.7] ${
                          isDarkCard ? 'text-[var(--t-on-dark-muted)]' : 'text-[var(--t-muted)]'
                        }`}
                      >
                        {item.summary}
                      </p>
                    </div>

                    {item.highlight && (
                      <div
                        className={`mt-7 pt-5 border-t flex items-baseline justify-between gap-4 ${
                          isDarkCard ? 'border-[var(--t-dark-border)]' : 'border-[var(--t-border)]'
                        }`}
                      >
                        <span
                          className={`text-xs font-display font-bold uppercase tracking-[0.1em] ${
                            isDarkCard ? 'text-[var(--t-on-dark-muted)]' : 'text-[var(--t-muted)]'
                          }`}
                        >
                          Academic Milestone
                        </span>
                        <span
                          className={`font-display font-extrabold text-lg sm:text-xl ${
                            isDarkCard ? 'text-[var(--t-accent)]' : 'text-[var(--t-ink)]'
                          }`}
                        >
                          {item.highlight}
                        </span>
                      </div>
                    )}
                  </MotionCard>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
