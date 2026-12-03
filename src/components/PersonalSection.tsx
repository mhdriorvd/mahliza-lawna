import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PortfolioContent } from '../types/cms';
import { ClipboardIcon, GlobeIcon } from './Icons';
import { SoftwareLogo, StarRating } from './SoftwareLogo';

gsap.registerPlugin(ScrollTrigger);

interface PersonalSectionProps {
  personal: PortfolioContent['personal'];
  availabilityLabel: string;
  location: string;
}

export function PersonalSection({
  personal,
  availabilityLabel,
  location,
}: PersonalSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.personal-reveal', {
          y: 30,
          opacity: 0,
          duration: 0.78,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        });

        gsap.to('.personal-photo-parallax', {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: {
            trigger: '.personal-photo-frame',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        });

        gsap.from('.capability-panel', {
          y: 26,
          opacity: 0,
          duration: 0.72,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.capabilities-grid',
            start: 'top 82%',
            once: true,
          },
        });
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const hardSkills = personal.hardSkills.filter((item) => item.trim().length > 0);
  const softwareItems = personal.softwareItems.filter((item) => item.name.trim().length > 0);
  const careerFocus = personal.careerFocus.filter((item) => item.trim().length > 0);
  const workStyleItems = personal.workStyleItems.filter(
    (item) => item.title.trim().length > 0 || item.description.trim().length > 0,
  );

  return (
    <section
      id="personal"
      ref={sectionRef}
      data-theme-section="personal"
      className="bg-[var(--sec-bg,var(--t-canvas))] py-16 sm:py-22 lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="border-t border-[var(--t-border)] pt-8 sm:pt-10 flex flex-wrap items-center justify-between gap-4">
          <p className="personal-reveal font-display font-bold text-xs tracking-[0.14em] uppercase text-[var(--t-accent-text)]">
            01 / {personal.sectionLabel}
          </p>
          <p className="personal-reveal text-sm font-medium text-[var(--t-muted)]">
            {availabilityLabel} · {location}
          </p>
        </div>

        <div className="mt-10 lg:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 personal-reveal">
            <div className="personal-photo-frame relative overflow-hidden rounded-[1.75rem_4.25rem_1.75rem_4.25rem] bg-[var(--t-dark)] aspect-[4/5] max-w-md mx-auto lg:max-w-none shadow-[0_18px_44px_rgba(22,36,28,0.12)]">
              <img
                src={personal.aboutImage}
                alt={personal.aboutImageAlt}
                width={1200}
                height={1797}
                loading="lazy"
                decoding="async"
                className="personal-photo-parallax w-full h-[112%] object-cover object-[50%_18%]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111C16]/92 via-[#111C16]/72 to-transparent p-5 sm:p-6">
                <p className="font-display font-bold text-sm text-[#F5F5EB]">
                  Universitas Sumatera Utara · Class of 2026
                </p>
                <p className="text-xs text-[#D5E0D9] mt-0.5">
                  Now pursuing Bachelor of Management (S1) at Binus University
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <h2 className="personal-reveal font-display font-extrabold tracking-[-0.025em] leading-[1.1] text-[clamp(1.9rem,4vw,3.1rem)] text-[var(--t-ink)]">
              {personal.heading}
            </h2>

            <p className="personal-reveal mt-5 text-lg sm:text-[1.18rem] leading-[1.6] font-medium text-[var(--t-ink)]">
              {personal.lead}
            </p>

            <div className="mt-5 space-y-4 text-[15.5px] leading-[1.72] text-[var(--t-muted)]">
              {personal.paragraphs.map((paragraph, index) => (
                <p key={index} className="personal-reveal">
                  {paragraph}
                </p>
              ))}
            </div>

            {careerFocus.length > 0 && (
              <div className="personal-reveal mt-8 pt-7 border-t border-[var(--t-border)]">
                {personal.careerFocusHeading.trim() && (
                  <h3 className="font-display font-bold text-sm uppercase tracking-[0.08em] text-[var(--t-accent-text)]">
                    {personal.careerFocusHeading}
                  </h3>
                )}
                <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {careerFocus.map((area, index) => (
                    <li
                      key={`${area}-${index}`}
                      className="flex items-center gap-3 rounded-xl bg-[var(--t-card)] border border-[var(--t-border)] px-4 py-3 text-sm font-semibold text-[var(--t-ink)]"
                    >
                      <span
                        className="w-2 h-2 rounded-full bg-[var(--t-accent-dot)] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Capabilities layout: left card spans full height; right column splits into two equal 1/2-height cards. */}
        <div className="capabilities-grid mt-14 lg:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div
            data-capability-card="left"
            className="capability-panel lg:col-span-6 h-full t-card bg-[var(--t-card)] border border-[var(--t-border)] p-6 sm:p-8 flex flex-col"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                {personal.skillsCategoryLabel.trim() && (
                  <p className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[var(--t-accent-text)]">
                    {personal.skillsCategoryLabel}
                  </p>
                )}
                <h3 className="mt-1.5 font-display font-extrabold text-2xl text-[var(--t-ink)]">
                  {personal.skillsHeading}
                </h3>
              </div>
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[var(--t-accent-soft)] text-[var(--t-on-accent-soft)] shrink-0">
                <ClipboardIcon className="w-5 h-5" />
              </span>
            </div>

            <div className="mt-6 flex-1 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--t-border)]">
                  <h4 className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[var(--t-accent-text)]">
                    {personal.hardSkillsLabel}
                  </h4>
                  <span className="text-xs font-display font-bold text-[var(--t-muted)]">
                    {hardSkills.length}
                  </span>
                </div>
                {hardSkills.length === 0 ? (
                  <p className="mt-3 text-sm text-[var(--t-muted)]">
                    No hard skills published yet. Add items in the CMS under Personal &amp; Skills.
                  </p>
                ) : (
                  <ul className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {hardSkills.map((skill, index) => (
                      <li
                        key={`${skill}-${index}`}
                        className="flex items-center gap-2.5 rounded-xl bg-[var(--t-canvas-soft)] border border-[var(--t-border)] px-3.5 py-2.5 text-sm font-semibold text-[var(--t-ink)]"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[var(--t-accent-dot)] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-5 border-t border-[var(--t-border)]">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--t-border)]">
                  <h4 className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[var(--t-accent-text)]">
                    {personal.softwareLabel}
                  </h4>
                  <span className="text-xs font-display font-bold text-[var(--t-muted)]">
                    {softwareItems.length}
                  </span>
                </div>
                {softwareItems.length === 0 ? (
                  <p className="mt-3 text-sm text-[var(--t-muted)]">
                    No software items published yet. Add items in the CMS under Personal &amp;
                    Skills.
                  </p>
                ) : (
                  <ul className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {softwareItems.map((tool) => (
                      <li
                        key={tool.id}
                        className="flex items-center gap-3 rounded-xl bg-[var(--t-canvas-soft)] border border-[var(--t-border)] px-3.5 py-2.5 text-[var(--t-ink)]"
                      >
                        <SoftwareLogo
                          presetLogo={tool.presetLogo}
                          customLogo={tool.customLogo}
                          logoStyle={tool.logoStyle}
                          name={tool.name}
                        />
                        <div className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold leading-snug text-[var(--t-ink)] truncate">
                            {tool.name}
                          </span>
                          {tool.rating > 0 && <StarRating rating={tool.rating} className="mt-1" />}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 lg:grid-rows-[1fr_1fr] gap-6">
            <div
              data-capability-card="right-top"
              className="capability-panel h-full t-card bg-[var(--t-card)] border border-[var(--t-border)] p-6 sm:p-7 flex flex-col"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  {personal.languagesCategoryLabel.trim() && (
                    <p className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[var(--t-accent-text)]">
                      {personal.languagesCategoryLabel}
                    </p>
                  )}
                  <h3 className="mt-1.5 font-display font-extrabold text-xl sm:text-2xl text-[var(--t-ink)]">
                    {personal.languagesHeading}
                  </h3>
                </div>
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-[var(--t-accent-soft)] text-[var(--t-on-accent-soft)] shrink-0">
                  <GlobeIcon className="w-5 h-5" />
                </span>
              </div>

              {personal.languages.length === 0 ? (
                <p className="mt-4 text-sm text-[var(--t-muted)]">
                  No languages published yet. Add languages in the CMS under Personal &amp; Skills.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[var(--t-border)]">
                  {personal.languages.map((lang) => (
                    <div
                      key={lang.id}
                      className="py-3 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4"
                    >
                      <div className="sm:w-40 shrink-0">
                        <span className="block font-display font-bold text-[15px] text-[var(--t-ink)]">
                          {lang.name}
                        </span>
                        {lang.level?.trim() && (
                          <span className="mt-0.5 block text-[11px] font-display font-bold uppercase tracking-[0.06em] text-[var(--t-accent-text)]">
                            {lang.level}
                          </span>
                        )}
                      </div>
                      <p className="text-sm leading-relaxed text-[var(--t-muted)]">
                        {lang.context}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              data-capability-card="right-bottom"
              className="capability-panel on-dark h-full t-card bg-[var(--t-dark)] text-[var(--t-on-dark)] p-6 sm:p-7 flex flex-col"
            >
              <div>
                {personal.teamworkCategoryLabel.trim() && (
                  <p className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[var(--t-accent)]">
                    {personal.teamworkCategoryLabel}
                  </p>
                )}
                <h3 className="mt-1.5 font-display font-extrabold text-xl sm:text-2xl text-[var(--t-on-dark)]">
                  {personal.teamworkHeading}
                </h3>
              </div>

              {workStyleItems.length === 0 ? (
                <p className="mt-4 text-sm text-[var(--t-on-dark-muted)]">
                  No work style items published yet. Add items in the CMS under Personal &amp;
                  Skills.
                </p>
              ) : (
                <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                  {workStyleItems.map((item) => (
                    <li key={item.id} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--t-accent)] shrink-0"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        {item.title.trim() && (
                          <p className="font-display font-bold text-sm leading-snug text-[var(--t-on-dark)]">
                            {item.title}
                          </p>
                        )}
                        {item.description.trim() && (
                          <p
                            className={`${
                              item.title.trim() ? 'mt-1' : ''
                            } whitespace-pre-line text-sm leading-relaxed text-[var(--t-on-dark-muted)]`}
                          >
                            {item.description}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
