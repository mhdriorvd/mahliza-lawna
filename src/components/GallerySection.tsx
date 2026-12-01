import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PortfolioContent } from '../types/cms';
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon, ExpandIcon } from './Icons';

gsap.registerPlugin(ScrollTrigger);

interface GallerySectionProps {
  gallery: PortfolioContent['gallery'];
}

const AUTO_ADVANCE_MS = 4000;

export function GallerySection({ gallery }: GallerySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const slideDirectionRef = useRef<1 | -1>(1);
  const hasInteractedRef = useRef(false);

  const items = gallery.items.filter((item) => item.image.trim().length > 0);
  const count = items.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeIndex = count > 0 ? activeIndex % count : 0;
  const activeItem = count > 0 ? items[safeIndex] : null;

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, count]);

  const goNext = useCallback(() => {
    if (count < 2) return;
    hasInteractedRef.current = true;
    slideDirectionRef.current = 1;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count < 2) return;
    hasInteractedRef.current = true;
    slideDirectionRef.current = -1;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goTo = useCallback(
    (targetIndex: number) => {
      if (targetIndex === safeIndex || targetIndex < 0 || targetIndex >= count) return;
      hasInteractedRef.current = true;
      slideDirectionRef.current = targetIndex > safeIndex ? 1 : -1;
      setActiveIndex(targetIndex);
    },
    [count, safeIndex],
  );

  // Continuous slow auto-slide; still pauses while interacting via hover, keyboard focus, lightbox, or reduced motion.
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (count < 2 || reducedMotion || hoverPaused || focusPaused || lightboxOpen) return;

    const timer = window.setInterval(() => {
      hasInteractedRef.current = true;
      slideDirectionRef.current = 1;
      setActiveIndex((prev) => (prev + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [count, safeIndex, hoverPaused, focusPaused, lightboxOpen]);

  // Initial ScrollTrigger reveal when section enters viewport.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.gallery-entrance', {
          y: 28,
          opacity: 0,
          duration: 0.78,
          stagger: 0.1,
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

  // GSAP slide transition for the dedicated description card copy and active-scaled portrait cards.
  useEffect(() => {
    if (!hasInteractedRef.current) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const dir = slideDirectionRef.current;
    const ctx = gsap.context(() => {
      if (copyRef.current) {
        gsap.fromTo(
          copyRef.current.children,
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.05,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      if (trackRef.current) {
        const activeCard = trackRef.current.querySelector('[data-slot="0"]');
        const secondaryCards = trackRef.current.querySelectorAll('[data-slot="1"], [data-slot="2"]');

        if (activeCard) {
          gsap.fromTo(
            activeCard,
            { x: dir * 48, scale: 0.92, opacity: 0.72 },
            {
              x: 0,
              scale: 1,
              opacity: 1,
              duration: 0.62,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
          );
        }

        if (secondaryCards.length > 0) {
          gsap.fromTo(
            secondaryCards,
            { x: dir * 36, opacity: 0.7 },
            {
              x: 0,
              opacity: 1,
              duration: 0.58,
              stagger: 0.06,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
          );
        }
      }
    });

    return () => ctx.revert();
  }, [safeIndex]);

  useEffect(() => {
    if (!lightboxOpen) return;
    lightboxCloseRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      } else if (event.key === 'ArrowRight') {
        goNext();
      } else if (event.key === 'ArrowLeft') {
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, goNext, goPrev]);

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 44) return;
    if (delta < 0) {
      goNext();
    } else {
      goPrev();
    }
  };

  const visibleSlots =
    count === 0
      ? []
      : Array.from({ length: Math.min(3, count) }, (_, offset) => {
          const itemIndex = (safeIndex + offset) % count;
          return { offset, itemIndex, item: items[itemIndex] };
        });

  return (
    <section
      id="gallery"
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Photo gallery slider"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setFocusPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocusPaused(false);
        }
      }}
      onKeyDown={(event) => {
        if (lightboxOpen) return;
        if (event.key === 'ArrowRight') {
          goNext();
        } else if (event.key === 'ArrowLeft') {
          goPrev();
        }
      }}
      className="relative bg-[#ECECE0] border-t border-[#DADBCA] py-16 sm:py-22 lg:pt-32 lg:pb-24 overflow-x-clip"
    >
      {count === 0 || !activeItem ? (
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
          <p className="font-display font-bold text-xs tracking-[0.14em] uppercase text-[#476208]">
            04 / {gallery.sectionLabel}
          </p>
          <h2 className="mt-2.5 font-display font-extrabold tracking-[-0.03em] leading-[1.06] text-[clamp(2rem,4vw,3.1rem)] text-[#1A1F25]">
            {gallery.heading}
          </h2>
          <div className="mt-8 rounded-3xl bg-white border border-[#D8DAC8] p-8 text-center">
            <p className="font-display font-bold text-lg text-[#1A1F25]">
              No gallery photos published yet.
            </p>
            <p className="mt-2 text-sm text-[#47524C]">
              Upload or add gallery photos in the CMS admin panel under the Gallery tab.
            </p>
          </div>
        </div>
      ) : (
        <div className="w-full lg:grid lg:grid-cols-12 lg:items-center gap-y-10">
          {/* Left column: static section heading separated from the dedicated photo description card */}
          <div className="gallery-entrance px-5 sm:px-8 lg:pl-[max(3rem,calc((100vw-1320px)/2+3rem))] lg:pr-8 lg:col-span-5 flex flex-col justify-center">
            <div>
              <p className="font-display font-bold text-xs tracking-[0.14em] uppercase text-[#476208]">
                04 / {gallery.sectionLabel}
              </p>
              <h2 className="mt-2.5 font-display font-extrabold tracking-[-0.03em] leading-[1.06] text-[clamp(2.15rem,4.1vw,3.25rem)] text-[#1A1F25]">
                {gallery.heading}
              </h2>
            </div>

            {/* Dedicated card for active photo metadata, title, description, and preview action */}
            <div className="mt-6 rounded-3xl bg-white border border-[#D8DAC8] p-6 sm:p-7 shadow-[0_14px_34px_rgba(26,31,37,0.06)] max-w-lg">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center rounded-lg bg-[#DEF4B4] px-3 py-1 text-xs font-display font-bold text-[#1A1F25]">
                  {activeItem.tag || 'Documentation'}
                </span>
                <span className="font-display font-bold text-xs tracking-[0.1em] text-[#47524C]">
                  {String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                </span>
              </div>

              <div ref={copyRef} className="mt-4 min-h-[132px] sm:min-h-[138px]" aria-live="polite">
                <h3 className="font-display font-extrabold tracking-[-0.025em] leading-[1.12] text-2xl sm:text-[1.75rem] text-[#1A1F25]">
                  {activeItem.title}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.68] text-[#47524C] line-clamp-3">
                  {activeItem.description.replace(/\s+/g, ' ').trim()}
                </p>
              </div>

              <div className="mt-5 pt-5 border-t border-[#ECECE0] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#16241C] hover:bg-[#23382C] active:scale-[0.98] text-[#F5F5EB] font-display font-bold text-sm px-6 min-h-[48px] shadow-[0_8px_20px_rgba(22,36,28,0.14)] transition-all"
                >
                  <ExpandIcon className="w-4 h-4 shrink-0 text-[#BFF16A]" />
                  <span>{gallery.ctaLabel}</span>
                </button>
              </div>
            </div>

            {count > 1 && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 max-w-lg">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous gallery photo"
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white hover:bg-[#DEF4B4] active:scale-[0.96] border border-[#CFD2BF] text-[#1A1F25] transition-colors"
                  >
                    <ArrowLeftIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next gallery photo"
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white hover:bg-[#DEF4B4] active:scale-[0.96] border border-[#CFD2BF] text-[#1A1F25] transition-colors"
                  >
                    <ArrowRightIcon className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2" role="group" aria-label="Choose slide">
                  {items.map((item, idx) => {
                    const isCurrent = idx === safeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => goTo(idx)}
                        aria-label={`Show slide ${idx + 1}: ${item.title}`}
                        aria-current={isCurrent ? 'true' : undefined}
                        className="inline-flex items-center justify-center min-w-[28px] min-h-[44px] px-1"
                      >
                        <span
                          className={`block h-2 rounded-full transition-all duration-200 ${
                            isCurrent
                              ? 'w-7 bg-[#16241C]'
                              : 'w-2 bg-[#9FA79B] hover:bg-[#476208]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right active-scaled horizontal portrait track bleeding cleanly to right viewport edge */}
          <div
            className="gallery-entrance mt-10 lg:mt-0 pl-5 sm:pl-8 lg:pl-2 lg:col-span-7 overflow-hidden"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div
              ref={trackRef}
              className="flex items-center gap-4 sm:gap-5 xl:gap-6 select-none py-3"
            >
              {visibleSlots.map(({ offset, itemIndex, item }) => {
                const isFocal = offset === 0;
                return (
                  <button
                    key={`${item.id}-${offset}`}
                    type="button"
                    data-slot={offset}
                    onClick={() => {
                      if (isFocal) {
                        setLightboxOpen(true);
                      } else {
                        goTo(itemIndex);
                      }
                    }}
                    aria-label={
                      isFocal
                        ? `Open full photo: ${item.title}`
                        : `Select slide ${itemIndex + 1}: ${item.title}`
                    }
                    className={`group relative shrink-0 overflow-hidden text-left bg-[#1C3325] transition-all duration-300 ${
                      isFocal
                        ? 'w-[265px] h-[410px] sm:w-[330px] sm:h-[505px] xl:w-[375px] xl:h-[555px] rounded-[1.75rem] shadow-[0_22px_48px_rgba(22,36,28,0.2)]'
                        : 'w-[195px] h-[325px] sm:w-[245px] sm:h-[405px] xl:w-[280px] xl:h-[450px] rounded-[1.5rem] shadow-[0_12px_28px_rgba(22,36,28,0.12)] hover:-translate-y-1'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.alt}
                      width={788}
                      height={1400}
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full object-cover object-center transition-transform duration-500 ${
                        isFocal ? 'group-hover:scale-[1.03]' : 'group-hover:scale-[1.04]'
                      }`}
                    />

                    {!isFocal && (
                      <div
                        className="pointer-events-none absolute inset-0 bg-[#16241C]/22 group-hover:bg-[#16241C]/6 transition-colors duration-200"
                        aria-hidden="true"
                      />
                    )}

                    {isFocal && (
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111C16]/85 via-[#111C16]/35 to-transparent p-5 flex items-center justify-between gap-3">
                        <span className="block font-display font-bold text-base text-[#F5F5EB]">
                          {item.title}
                        </span>
                        <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#F5F5EB]/90 text-[#1A1F25] shrink-0">
                          <ExpandIcon className="w-4 h-4" />
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Full-bleed Photo & Rich Description Lightbox Modal */}
      {lightboxOpen && activeItem && (
        <div
          className="fixed inset-0 z-[80] bg-[#111C16]/88 flex items-center justify-center p-4 sm:p-6"
          role="presentation"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-lightbox-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[920px] max-h-[90vh] overflow-y-auto md:overflow-hidden rounded-3xl bg-white text-[#1A1F25] border border-[#D8DAC8] shadow-[0_28px_72px_rgba(0,0,0,0.45)] flex flex-col md:flex-row"
          >
            {/* Full edge-to-edge portrait photo panel with zero black padding bars */}
            <div className="w-full aspect-[9/14] md:aspect-auto md:w-[46%] lg:w-[47%] md:h-[min(86vh,760px)] shrink-0 overflow-hidden bg-[#1C3325]">
              <img
                src={activeItem.image}
                alt={activeItem.alt}
                width={788}
                height={1400}
                className="w-full h-full object-cover object-center block"
              />
            </div>

            <div className="flex-1 min-w-0 md:h-[min(86vh,760px)] md:overflow-y-auto p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center rounded-lg bg-[#DEF4B4] px-3 py-1 text-xs font-display font-bold text-[#1A1F25]">
                    {String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                  </span>
                  <button
                    ref={lightboxCloseRef}
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close photo preview"
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#D8DAC8] text-[#1A1F25] hover:bg-[#F5F5EB] transition-colors"
                  >
                    <CloseIcon className="w-5 h-5" />
                  </button>
                </div>

                {activeItem.tag && (
                  <p className="mt-5 text-xs font-display font-bold uppercase tracking-[0.12em] text-[#476208]">
                    {activeItem.tag}
                  </p>
                )}

                <h3
                  id="gallery-lightbox-title"
                  className="mt-2 font-display font-extrabold text-2xl sm:text-3xl leading-tight text-[#1A1F25]"
                >
                  {activeItem.title}
                </h3>

                <div className="mt-4 space-y-4 text-[15px] leading-[1.75] text-[#47524C]">
                  {activeItem.description
                    .split(/\n+/)
                    .map((para) => para.trim())
                    .filter(Boolean)
                    .map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                </div>
              </div>

              {count > 1 && (
                <div className="pt-5 border-t border-[#E6E7D9] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={goPrev}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#CFD2BF] hover:bg-[#F5F5EB] text-[#1A1F25] font-semibold text-sm px-4 min-h-[44px] transition-colors"
                  >
                    <ArrowLeftIcon className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#BFF16A] hover:bg-[#ACE44E] text-[#1A1F25] font-display font-bold text-sm px-5 min-h-[44px] transition-colors"
                  >
                    <span>Next</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
