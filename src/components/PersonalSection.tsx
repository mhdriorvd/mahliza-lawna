import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PortfolioContent } from '../types/cms';
import { GlobeIcon } from './Icons';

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

  return (
    <section id="personal" ref={sectionRef} className="bg-[#F5F5EB] py-16 sm:py-22 lg:py-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="border-t border-[#D8DAC8] pt-8 sm:pt-10 flex flex-wrap items-center justify-between gap-4">
          <p className="personal-reveal font-display font-bold text-xs tracking-[0.14em] uppercase text-[#476208]">
            01 / {personal.sectionLabel}
          </p>
          <p className="personal-reveal text-sm font-medium text-[#47524C]">
            {availabilityLabel} · {location}
          </p>
        </div>

        {/* Asymmetric editorial spread: organic portrait left, HR narrative right */}
        <div className="mt-10 lg:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 personal-reveal">
            <div className="personal-photo-frame relative overflow-hidden rounded-[1.75rem_4.25rem_1.75rem_4.25rem] bg-[#1C3325] aspect-[4/5] max-w-md mx-auto lg:max-w-none shadow-[0_18px_44px_rgba(22,36,28,0.12)]">
              <img
                src={personal.aboutImage}
                alt={personal.aboutImageAlt}
                width={2778}
                height={4160}
                loading="lazy"
                decoding="async"
                className="personal-photo-parallax w-full h-[112%] object-cover object-[50%_18%]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111C16]/85 via-[#111C16]/45 to-transparent p-5 sm:p-6">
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
            <h2 className="personal-reveal font-display font-extrabold tracking-[-0.025em] leading-[1.1] text-[clamp(1.9rem,4vw,3.1rem)] text-[#1A1F25]">
              {personal.heading}
            </h2>

            <p className="personal-reveal mt-5 text-lg sm:text-[1.18rem] leading-[1.6] font-medium text-[#28312B]">
              {personal.lead}
            </p>

            <div className="mt-5 space-y-4 text-[15.5px] leading-[1.72] text-[#47524C]">
              {personal.paragraphs.map((paragraph, index) => (
                <p key={index} className="personal-reveal">
                  {paragraph}
                </p>
              ))}
            </div>

            {personal.careerFocus.length > 0 && (
              <div className="personal-reveal mt-8 pt-7 border-t border-[#DCDDCC]">
                <h3 className="font-display font-bold text-sm uppercase tracking-[0.08em] text-[#476208]">
                  Full-Time Target Areas
                </h3>
                <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {personal.careerFocus.map((area) => (
                    <li
                      key={area}
                      className="flex items-center gap-3 rounded-xl bg-white border border-[#E2E3D4] px-4 py-3 text-sm font-semibold text-[#1A1F25]"
                    >
                      <span
                        className="w-2 h-2 rounded-full bg-[#6E9210] shrink-0"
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

        {/* Capabilities strip with deliberate hierarchy (languages wide, tools + competencies stacked) */}
        <div className="capabilities-grid mt-14 lg:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="capability-panel lg:col-span-7 rounded-3xl bg-white border border-[#DFDFD0] p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[#476208]">
                  Multilingual Advantage
                </p>
                <h3 className="mt-1.5 font-display font-extrabold text-2xl text-[#1A1F25]">
                  Three Working Languages
                </h3>
              </div>
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#DEF4B4] text-[#1A1F25] shrink-0">
                <GlobeIcon className="w-5 h-5" />
              </span>
            </div>

            <div className="mt-6 divide-y divide-[#ECECE0]">
              {personal.languages.map((lang, idx) => (
                <div
                  key={lang.id}
                  className="py-4 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-5"
                >
                  <div className="sm:w-36 shrink-0 flex items-center gap-2.5">
                    <span className="font-display font-bold text-xs text-[#476208]">
                      0{idx + 1}
                    </span>
                    <span className="font-display font-bold text-base text-[#1A1F25]">
                      {lang.name}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#47524C]">{lang.context}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="capability-panel rounded-3xl bg-white border border-[#DFDFD0] p-6 sm:p-7">
              <p className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[#476208]">
                Software &amp; Administration
              </p>
              <h3 className="mt-1.5 font-display font-extrabold text-xl text-[#1A1F25]">
                Daily Productivity Suite
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {personal.softwareTools.map((tool) => (
                  <li
                    key={tool}
                    className="rounded-lg bg-[#F5F5EB] border border-[#D8DAC8] px-3.5 py-2 text-sm font-semibold text-[#1A1F25]"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
            </div>

            <div className="capability-panel rounded-3xl bg-[#16241C] text-[#F5F5EB] p-6 sm:p-7 flex-1">
              <p className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[#BFF16A]">
                Core Competencies
              </p>
              <h3 className="mt-1.5 font-display font-extrabold text-xl text-[#F5F5EB]">
                How I Work With Teams
              </h3>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-[#D6E0D9]">
                {personal.coreCompetencies.map((skill) => (
                  <li key={skill} className="flex items-start gap-2.5">
                    <span
                      className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#BFF16A] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
