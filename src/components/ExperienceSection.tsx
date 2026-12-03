import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ExperienceItem, PortfolioContent } from '../types/cms';
import { ArrowRightIcon, ChevronDownIcon } from './Icons';
import { MotionCard } from './MotionCard';

gsap.registerPlugin(ScrollTrigger);

interface ExperienceSectionProps {
  experience: PortfolioContent['experience'];
}

function getDynamicGridClasses(count: number): string {
  if (count <= 1) return 'grid-cols-1';
  if (count === 2 || count === 4) return 'grid-cols-1 md:grid-cols-2';
  return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
}

export function ExperienceSection({ experience }: ExperienceSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const featuredGridRef = useRef<HTMLDivElement>(null);
  const supportingGridRef = useRef<HTMLDivElement>(null);
  const [featuredTopMinHeight, setFeaturedTopMinHeight] = useState<number | null>(null);
  const [supportingTopMinHeight, setSupportingTopMinHeight] = useState<number | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    experience.items.forEach((item) => {
      if (item.featured) initial[item.id] = true;
    });
    return initial;
  });

  // Expand newly loaded featured roles without overwriting manual collapse choices.
  useEffect(() => {
    setExpandedIds((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const item of experience.items) {
        if (item.featured && !(item.id in next)) {
          next[item.id] = true;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [experience.items]);

  // Build filter tabs dynamically from CMS categories (plus any extra category present on items).
  const filterOptions = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = ['All'];
    const addUnique = (raw: string) => {
      const cleaned = raw.trim();
      if (!cleaned || cleaned === 'All' || seen.has(cleaned)) return;
      seen.add(cleaned);
      list.push(cleaned);
    };
    (experience.categories ?? []).forEach(addUnique);
    experience.items.forEach((item) => addUnique(item.category));
    return list;
  }, [experience.categories, experience.items]);

  // Reset active filter to All if the selected category was renamed or deleted in CMS.
  useEffect(() => {
    if (!filterOptions.includes(activeFilter)) {
      setActiveFilter('All');
    }
  }, [filterOptions, activeFilter]);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'All') return experience.items;
    return experience.items.filter((item) => item.category === activeFilter);
  }, [activeFilter, experience.items]);

  const featuredItems = useMemo(
    () => filteredItems.filter((item) => item.featured),
    [filteredItems],
  );
  const supportingItems = useMemo(
    () => filteredItems.filter((item) => !item.featured),
    [filteredItems],
  );

  // Measure inner top content blocks per multi-column row so collapsed cards match exactly,
  // while expanded cards grow independently to fit their own responsibility list.
  const syncRowHeights = useCallback(() => {
    const measureGroup = (gridEl: HTMLDivElement | null, minBreakpoint: number): number | null => {
      if (!gridEl || window.innerWidth < minBreakpoint) return null;
      const innerTops = Array.from(
        gridEl.querySelectorAll<HTMLElement>('[data-exp-card-top-inner]'),
      );
      if (innerTops.length < 2) return null;

      const maxHeight = Math.ceil(
        innerTops.reduce((max, el) => Math.max(max, el.getBoundingClientRect().height), 0),
      );
      return maxHeight > 0 ? maxHeight : null;
    };

    setFeaturedTopMinHeight(
      featuredItems.length >= 2 ? measureGroup(featuredGridRef.current, 768) : null,
    );
    setSupportingTopMinHeight(
      supportingItems.length >= 2 ? measureGroup(supportingGridRef.current, 768) : null,
    );
  }, [featuredItems.length, supportingItems.length]);

  useLayoutEffect(() => {
    syncRowHeights();

    const observer = new ResizeObserver(() => {
      syncRowHeights();
    });
    if (featuredGridRef.current) observer.observe(featuredGridRef.current);
    if (supportingGridRef.current) observer.observe(supportingGridRef.current);

    let cancelled = false;
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) syncRowHeights();
      });
    }

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [syncRowHeights, activeFilter, featuredItems.length, supportingItems.length, experience.items]);

  // ScrollTrigger entrance on initial scroll into Experience.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.exp-header-reveal', {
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
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  // Re-run GSAP card motion choreography whenever the filter or item list changes.
  useEffect(() => {
    const container = listRef.current;
    if (!container) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cards = container.querySelectorAll('.exp-motion-entry');
      if (cards.length === 0) return;

      const ctx = gsap.context(() => {
        const rect = container.getBoundingClientRect();
        const alreadyInView = rect.top < window.innerHeight * 0.9;

        gsap.fromTo(
          cards,
          { y: 28, opacity: 0, scale: 0.985 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.58,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            ...(alreadyInView
              ? {}
              : {
                  scrollTrigger: {
                    trigger: container,
                    start: 'top 86%',
                    once: true,
                  },
                }),
          },
        );
      }, container);

      ScrollTrigger.refresh();
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [activeFilter, experience.items]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const countForFilter = (option: string) => {
    if (option === 'All') return experience.items.length;
    return experience.items.filter((item) => item.category === option).length;
  };

  const renderCard = (
    item: ExperienceItem,
    emphasized: boolean,
    topMinHeight: number | null,
  ) => {
    const isExpanded = Boolean(expandedIds[item.id]);

    return (
      <div key={item.id} className="exp-motion-entry">
        <MotionCard
          intensity={emphasized ? 4.5 : 3.5}
          className={`t-card p-6 sm:p-8 border transition-colors duration-200 ${
            emphasized
              ? 'bg-[var(--t-card)] border-[var(--t-border-strong)] shadow-[0_14px_38px_rgba(22,36,28,0.08)]'
              : 'bg-[var(--t-card)] border-[var(--t-border)] hover:border-[var(--t-border-strong)] shadow-[0_8px_24px_rgba(26,31,37,0.05)]'
          }`}
        >
          <div
            data-exp-card-top
            style={topMinHeight ? { minHeight: `${topMinHeight}px` } : undefined}
          >
            <div data-exp-card-top-inner>
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg px-3 py-1 text-xs font-display font-bold tracking-[0.03em] bg-[var(--t-accent-soft)] text-[var(--t-on-accent-soft)]">
                    {item.category}
                  </span>
                  <span className="text-sm font-semibold text-[var(--t-accent-text)]">
                    {item.period}
                  </span>
                </div>
                {item.location && (
                  <span className="text-xs font-medium text-[var(--t-muted)]">{item.location}</span>
                )}
              </div>

              <h3 className="mt-4 font-display font-extrabold text-xl sm:text-2xl leading-snug text-[var(--t-ink)]">
                {item.role}
              </h3>
              <p className="mt-1 font-display font-bold text-[15px] text-[var(--t-muted)]">
                {item.organization}
              </p>

              <p className="mt-4 text-[15px] leading-[1.68] text-[var(--t-muted)]">
                {item.summary}
              </p>
            </div>
          </div>

          {item.responsibilities.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[var(--t-border)]">
              <button
                type="button"
                onClick={() => toggleExpand(item.id)}
                aria-expanded={isExpanded}
                aria-controls={`exp-details-${item.id}`}
                className="inline-flex items-center gap-2 min-h-[44px] text-sm font-display font-bold text-[var(--t-ink)] hover:text-[var(--t-accent-text)] transition-colors"
              >
                <span>
                  {isExpanded
                    ? 'Hide responsibilities'
                    : `View key responsibilities (${item.responsibilities.length})`}
                </span>
                <ChevronDownIcon
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isExpanded && (
                <ul
                  id={`exp-details-${item.id}`}
                  className="mt-3 space-y-2.5 text-[14.5px] leading-[1.65] text-[var(--t-ink)]"
                >
                  {item.responsibilities.map((point, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <span
                        className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--t-accent-dot)] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </MotionCard>
      </div>
    );
  };

  return (
    <section
      id="experience"
      ref={sectionRef}
      data-theme-section="experience"
      className="bg-[var(--sec-bg,var(--t-canvas))] py-16 sm:py-22 lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <p className="exp-header-reveal font-display font-bold text-xs tracking-[0.14em] uppercase text-[var(--t-accent-text)]">
          03 / {experience.sectionLabel}
        </p>
        <div className="mt-3 flex flex-col items-center gap-6">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="exp-header-reveal whitespace-pre-line font-display font-extrabold tracking-[-0.025em] leading-[1.1] text-[clamp(1.9rem,4vw,3.05rem)] text-[var(--t-ink)]">
              {experience.heading}
            </h2>
            <p className="exp-header-reveal mx-auto mt-4 max-w-3xl whitespace-pre-line text-[15.5px] leading-[1.7] text-[var(--t-muted)] text-justify [text-align-last:center]">
              {experience.intro}
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter experience by category"
            className="exp-header-reveal flex flex-wrap justify-center gap-2"
          >
            {filterOptions.map((option) => {
              const isSelected = activeFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveFilter(option)}
                  className={`inline-flex items-center gap-2 t-pill px-4 sm:px-5 min-h-[44px] text-sm font-semibold border transition-colors ${
                    isSelected
                      ? 'bg-[var(--t-dark)] text-[var(--t-on-dark)] border-[var(--t-dark)]'
                      : 'bg-[var(--t-card)] text-[var(--t-ink)] border-[var(--t-border)] hover:bg-[var(--t-surface-alt)]'
                  }`}
                >
                  <span>{option}</span>
                  <span
                    className={`text-xs font-display font-bold px-2 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-[var(--t-accent)] text-[var(--t-on-accent)]'
                        : 'bg-[var(--t-surface-alt)] text-[var(--t-muted)]'
                    }`}
                  >
                    {countForFilter(option)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div ref={listRef} className="mt-10 lg:mt-14">
          {filteredItems.length === 0 ? (
            <div className="t-card bg-[var(--t-card)] border border-[var(--t-border)] p-8 sm:p-10 text-center">
              <p className="font-display font-bold text-lg text-[var(--t-ink)]">
                No roles match the "{activeFilter}" filter.
              </p>
              <p className="mt-2 text-sm text-[var(--t-muted)]">
                Switch back to all roles or add entries for this category in the CMS admin panel.
              </p>
              {activeFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setActiveFilter('All')}
                  className="mt-5 inline-flex items-center justify-center t-pill bg-[var(--t-accent)] hover:bg-[var(--t-accent-hover)] text-[var(--t-on-accent)] font-display font-bold text-sm px-6 min-h-[44px] transition-colors"
                >
                  Show All Roles
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              {/* Career progression highlight for featured roles (configurable & toggleable in CMS) */}
              {featuredItems.length > 0 && (
                <div>
                  {experience.progressionEnabled &&
                    (experience.progressionFrom.trim() || experience.progressionTo.trim()) && (
                      <div className="mb-5 flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-display font-bold text-[var(--t-accent-text)]">
                        {experience.progressionLabel.trim() && (
                          <span>{experience.progressionLabel}</span>
                        )}
                        <span className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl sm:rounded-full bg-[var(--t-accent-soft)] text-[var(--t-on-accent-soft)] px-3.5 py-1.5">
                          {experience.progressionFrom.trim() && (
                            <span>{experience.progressionFrom}</span>
                          )}
                          {experience.progressionFrom.trim() && experience.progressionTo.trim() && (
                            <ArrowRightIcon className="w-3.5 h-3.5 shrink-0" />
                          )}
                          {experience.progressionTo.trim() && (
                            <span>{experience.progressionTo}</span>
                          )}
                        </span>
                      </div>
                    )}

                  <div
                    ref={featuredGridRef}
                    className={`grid ${getDynamicGridClasses(featuredItems.length)} gap-6 items-start`}
                  >
                    {featuredItems.map((item) => renderCard(item, true, featuredTopMinHeight))}
                  </div>
                </div>
              )}

              {/* Supporting roles (subheading editable or hidden when empty in CMS) */}
              {supportingItems.length > 0 && (
                <div>
                  {experience.supportingHeading.trim() && (
                    <h3 className="mb-5 font-display font-bold text-xs uppercase tracking-[0.14em] text-[var(--t-accent-text)]">
                      {experience.supportingHeading}
                    </h3>
                  )}
                  <div
                    ref={supportingGridRef}
                    className={`grid ${getDynamicGridClasses(supportingItems.length)} gap-5 items-start`}
                  >
                    {supportingItems.map((item) =>
                      renderCard(item, false, supportingTopMinHeight),
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
