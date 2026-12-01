import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PortfolioContent } from '../types/cms';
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
      className="bg-[#ECECE0] py-16 sm:py-22 lg:py-28 border-y border-[#DADBCA]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <div className="lg:col-span-7">
            <p className="edu-header-reveal font-display font-bold text-xs tracking-[0.14em] uppercase text-[#476208]">
              02 / {education.sectionLabel}
            </p>
            <h2 className="edu-header-reveal mt-3 font-display font-extrabold tracking-[-0.025em] leading-[1.1] text-[clamp(1.9rem,4vw,3.05rem)] text-[#1A1F25]">
              {education.heading}
            </h2>
          </div>
          <p className="edu-header-reveal lg:col-span-5 text-[15.5px] leading-[1.7] text-[#47524C]">
            {education.intro}
          </p>
        </div>

        {education.items.length === 0 ? (
          <div className="mt-10 rounded-3xl bg-white border border-[#D8DAC8] p-8 text-center">
            <p className="font-display font-bold text-lg text-[#1A1F25]">
              No education entries published yet.
            </p>
            <p className="mt-2 text-sm text-[#47524C]">
              Add degrees or academic programs through the CMS admin panel.
            </p>
          </div>
        ) : (
          <div className="edu-cards-wrap mt-10 lg:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {education.items.map((item) => {
              const isCurrent = item.status === 'Current';

              return (
                <div
                  key={item.id}
                  className={`edu-card-reveal ${
                    isCurrent ? 'lg:col-span-6' : 'lg:col-span-6'
                  }`}
                >
                  <MotionCard
                    intensity={4}
                    className={`h-full rounded-3xl p-6 sm:p-8 lg:p-9 flex flex-col justify-between transition-shadow duration-200 ${
                      isCurrent
                        ? 'on-dark bg-[#16241C] text-[#F5F5EB] shadow-[0_18px_42px_rgba(22,36,28,0.18)]'
                        : 'bg-white text-[#1A1F25] border border-[#D8DAC8] shadow-[0_10px_28px_rgba(26,31,37,0.06)]'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span
                          className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-display font-bold tracking-[0.04em] uppercase ${
                            isCurrent
                              ? 'bg-[#BFF16A] text-[#1A1F25]'
                              : 'bg-[#DEF4B4] text-[#1A1F25]'
                          }`}
                        >
                          <GraduationCapIcon className="w-4 h-4" />
                          <span>{item.status}</span>
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            isCurrent ? 'text-[#C8D4CC]' : 'text-[#47524C]'
                          }`}
                        >
                          {item.period}
                        </span>
                      </div>

                      <h3
                        className={`mt-6 font-display font-extrabold text-2xl sm:text-[1.75rem] leading-tight ${
                          isCurrent ? 'text-[#F5F5EB]' : 'text-[#1A1F25]'
                        }`}
                      >
                        {item.institution}
                      </h3>

                      <p
                        className={`mt-2 font-display font-bold text-base sm:text-lg ${
                          isCurrent ? 'text-[#BFF16A]' : 'text-[#476208]'
                        }`}
                      >
                        {item.degree}
                      </p>

                      {item.faculty && (
                        <p
                          className={`mt-1 text-sm ${
                            isCurrent ? 'text-[#C8D4CC]' : 'text-[#505C55]'
                          }`}
                        >
                          {item.faculty}
                        </p>
                      )}

                      <p
                        className={`mt-5 text-[15px] leading-[1.7] ${
                          isCurrent ? 'text-[#D6E0D9]' : 'text-[#47524C]'
                        }`}
                      >
                        {item.summary}
                      </p>
                    </div>

                    {item.highlight && (
                      <div
                        className={`mt-7 pt-5 border-t flex items-baseline justify-between gap-4 ${
                          isCurrent ? 'border-[#2A3F32]' : 'border-[#E6E7D9]'
                        }`}
                      >
                        <span
                          className={`text-xs font-display font-bold uppercase tracking-[0.1em] ${
                            isCurrent ? 'text-[#C8D4CC]' : 'text-[#505C55]'
                          }`}
                        >
                          Academic Milestone
                        </span>
                        <span
                          className={`font-display font-extrabold text-lg sm:text-xl ${
                            isCurrent ? 'text-[#BFF16A]' : 'text-[#1A1F25]'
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
