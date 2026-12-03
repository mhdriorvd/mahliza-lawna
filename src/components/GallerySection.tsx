import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useModalDialog } from '../hooks/useModalDialog';
import type { PortfolioContent } from '../types/cms';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  ExpandIcon,
  PauseIcon,
  PlayIcon,
} from './Icons';

gsap.registerPlugin(ScrollTrigger);

interface GallerySectionProps {
  gallery: PortfolioContent['gallery'];
}

/** Calm museum-pace continuous marquee velocity in CSS pixels per second */
const MARQUEE_SPEED_PX_PER_SEC = 38;
const MANUAL_GLIDE_MS = 650;

interface ManualTween {
  startPos: number;
  targetPos: number;
  startTime: number;
  durationMs: number;
}

interface TrackMetrics {
  viewportWidth: number;
  cardWidth: number;
  stepPx: number;
  cycleWidth: number;
  baseAnchorPx: number;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function wrapIntoMiddleCycle(pos: number, baseAnchor: number, cycleWidth: number): number {
  if (cycleWidth <= 0) return pos;
  const rel = pos - baseAnchor;
  const wrapped = ((rel % cycleWidth) + cycleWidth) % cycleWidth;
  return baseAnchor + wrapped;
}

export function GallerySection({ gallery }: GallerySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lightboxDialogRef = useRef<HTMLDivElement>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement>(null);
  const touchStartXRef = useRef<number | null>(null);

  const metricsRef = useRef<TrackMetrics>({
    viewportWidth: 0,
    cardWidth: 0,
    stepPx: 0,
    cycleWidth: 0,
    baseAnchorPx: 0,
  });
  const scrollPosRef = useRef<number>(0);
  const hasMeasuredRef = useRef<boolean>(false);
  const manualTweenRef = useRef<ManualTween | null>(null);
  const activeIndexRef = useRef<number>(0);

  const items = useMemo(
    () => gallery.items.filter((item) => item.image.trim().length > 0),
    [gallery.items],
  );
  const count = items.length;

  // Keep UP/DOWN zigzag seamless across loop boundaries even when slide count is odd
  const cycleLength = count > 1 ? (count % 2 === 1 ? count * 2 : count) : count;
  const copiesPerSide = count > 1 ? Math.max(1, Math.ceil(2200 / (cycleLength * 240))) : 0;
  const totalCopies = count > 1 ? copiesPerSide * 2 + 1 : 1;

  const trackEntries = useMemo(() => {
    if (count === 0) return [];
    if (count === 1) {
      return [
        {
          key: `single-${items[0].id}`,
          itemIndex: 0,
          item: items[0],
          isLowered: false,
          isInteractiveCopy: true,
        },
      ];
    }

    const entries: Array<{
      key: string;
      itemIndex: number;
      item: (typeof items)[number];
      isLowered: boolean;
      isInteractiveCopy: boolean;
    }> = [];

    for (let copy = 0; copy < totalCopies; copy += 1) {
      for (let localIdx = 0; localIdx < cycleLength; localIdx += 1) {
        const itemIndex = localIdx % count;
        const item = items[itemIndex];
        entries.push({
          key: `c${copy}-l${localIdx}-${item.id}`,
          itemIndex,
          item,
          isLowered: localIdx % 2 === 1,
          isInteractiveCopy: copy === copiesPerSide && localIdx < count,
        });
      }
    }

    return entries;
  }, [items, count, cycleLength, totalCopies, copiesPerSide]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeIndex = count > 0 ? activeIndex % count : 0;
  const activeItem = count > 0 ? items[safeIndex] : null;
  const isMarqueeRunning =
    count >= 2 &&
    !reducedMotion &&
    !userPaused &&
    !lightboxOpen &&
    !tabHidden;

  useEffect(() => {
    activeIndexRef.current = safeIndex;
  }, [safeIndex]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);

    const onVisibilityChange = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      mq.removeEventListener('change', onChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, count]);

  const applyTransform = useCallback((pos: number) => {
    if (!trackRef.current) return;
    trackRef.current.style.transform = `translate3d(${-pos}px, 0, 0)`;
  }, []);

  const syncActiveIndexFromPosition = useCallback(
    (pos: number) => {
      if (count < 2) return;
      const { stepPx, baseAnchorPx } = metricsRef.current;
      if (stepPx <= 0) return;
      const stepsFromAnchor = Math.round((pos - baseAnchorPx) / stepPx);
      const nextIndex = ((stepsFromAnchor % count) + count) % count;
      if (nextIndex !== activeIndexRef.current) {
        activeIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }
    },
    [count],
  );

  // Measure actual rendered card width, flex gap, and viewport width whenever layout resizes
  useEffect(() => {
    if (count < 2) {
      hasMeasuredRef.current = false;
      if (trackRef.current) {
        trackRef.current.style.transform = '';
      }
      return;
    }

    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const measure = () => {
      const cards = track.querySelectorAll<HTMLElement>('[data-gallery-card]');
      if (cards.length < 2) return;

      const viewportWidth = viewport.clientWidth;
      const firstCard = cards[0];
      const secondCard = cards[1];
      const cardWidth = firstCard.offsetWidth;
      const stepPx = secondCard.offsetLeft - firstCard.offsetLeft;
      if (viewportWidth <= 0 || cardWidth <= 0 || stepPx <= 0) return;

      const cycleWidth = cycleLength * stepPx;
      const anchorSlot = copiesPerSide * cycleLength;
      const baseAnchorPx = anchorSlot * stepPx + cardWidth / 2 - viewportWidth / 2;

      const prevMetrics = metricsRef.current;
      let nextPos: number;
      if (!hasMeasuredRef.current || prevMetrics.stepPx <= 0) {
        nextPos = baseAnchorPx + activeIndexRef.current * stepPx;
        hasMeasuredRef.current = true;
      } else {
        const fractionalStep =
          (scrollPosRef.current - prevMetrics.baseAnchorPx) / prevMetrics.stepPx;
        nextPos = wrapIntoMiddleCycle(
          baseAnchorPx + fractionalStep * stepPx,
          baseAnchorPx,
          cycleWidth,
        );
      }

      metricsRef.current = {
        viewportWidth,
        cardWidth,
        stepPx,
        cycleWidth,
        baseAnchorPx,
      };
      scrollPosRef.current = nextPos;
      manualTweenRef.current = null;
      applyTransform(nextPos);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);

    return () => observer.disconnect();
  }, [count, cycleLength, copiesPerSide, applyTransform]);

  // Single GPU-accelerated rAF loop for continuous glide + smooth manual arrow/dot transitions
  useEffect(() => {
    if (count < 2) return;

    let rafId = 0;
    let lastTimestamp: number | null = null;

    const tick = (now: number) => {
      const dtSec =
        lastTimestamp === null ? 0 : Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;

      const { cycleWidth, baseAnchorPx } = metricsRef.current;
      if (cycleWidth > 0) {
        const tween = manualTweenRef.current;
        if (tween) {
          const progress = Math.min(1, (now - tween.startTime) / tween.durationMs);
          const eased = easeOutCubic(progress);
          const rawPos = tween.startPos + (tween.targetPos - tween.startPos) * eased;
          const wrapped = wrapIntoMiddleCycle(rawPos, baseAnchorPx, cycleWidth);
          scrollPosRef.current = wrapped;
          applyTransform(wrapped);
          syncActiveIndexFromPosition(wrapped);

          if (progress >= 1) {
            manualTweenRef.current = null;
          }
        } else if (isMarqueeRunning) {
          const rawPos = scrollPosRef.current + MARQUEE_SPEED_PX_PER_SEC * dtSec;
          const wrapped = wrapIntoMiddleCycle(rawPos, baseAnchorPx, cycleWidth);
          scrollPosRef.current = wrapped;
          applyTransform(wrapped);
          syncActiveIndexFromPosition(wrapped);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [count, isMarqueeRunning, applyTransform, syncActiveIndexFromPosition]);

  const glideBySteps = useCallback(
    (deltaSteps: number) => {
      if (count < 2 || deltaSteps === 0) return;
      const { stepPx, baseAnchorPx, cycleWidth } = metricsRef.current;
      if (stepPx <= 0 || cycleWidth <= 0) {
        setActiveIndex((prev) => ((prev + deltaSteps) % count + count) % count);
        return;
      }

      const currentPos = scrollPosRef.current;
      const nearestStep = Math.round((currentPos - baseAnchorPx) / stepPx);
      const targetStep = nearestStep + deltaSteps;
      const targetPos = baseAnchorPx + targetStep * stepPx;

      if (reducedMotion) {
        const wrapped = wrapIntoMiddleCycle(targetPos, baseAnchorPx, cycleWidth);
        scrollPosRef.current = wrapped;
        applyTransform(wrapped);
        syncActiveIndexFromPosition(wrapped);
        return;
      }

      manualTweenRef.current = {
        startPos: currentPos,
        targetPos,
        startTime: performance.now(),
        durationMs: MANUAL_GLIDE_MS,
      };
    },
    [count, reducedMotion, applyTransform, syncActiveIndexFromPosition],
  );

  const goNext = useCallback(() => {
    if (lightboxOpen) {
      setActiveIndex((prev) => (prev + 1) % count);
      return;
    }
    glideBySteps(1);
  }, [count, lightboxOpen, glideBySteps]);

  const goPrev = useCallback(() => {
    if (lightboxOpen) {
      setActiveIndex((prev) => (prev - 1 + count) % count);
      return;
    }
    glideBySteps(-1);
  }, [count, lightboxOpen, glideBySteps]);

  const goTo = useCallback(
    (targetIndex: number) => {
      if (targetIndex < 0 || targetIndex >= count) return;
      const current = activeIndexRef.current;
      if (targetIndex === current) return;
      const forwardSteps = (targetIndex - current + count) % count;
      const backwardSteps = (current - targetIndex + count) % count;
      const deltaSteps = forwardSteps <= backwardSteps ? forwardSteps : -backwardSteps;
      glideBySteps(deltaSteps);
    },
    [count, glideBySteps],
  );

  const openSlideLightbox = useCallback(
    (targetIndex: number) => {
      if (targetIndex < 0 || targetIndex >= count) return;
      activeIndexRef.current = targetIndex;
      setActiveIndex(targetIndex);
      setLightboxOpen(true);
    },
    [count],
  );

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    syncActiveIndexFromPosition(scrollPosRef.current);
  }, [syncActiveIndexFromPosition]);

  useModalDialog({
    open: lightboxOpen,
    dialogRef: lightboxDialogRef,
    initialFocusRef: lightboxCloseRef,
    onClose: closeLightbox,
    onArrowLeft: count > 1 ? goPrev : undefined,
    onArrowRight: count > 1 ? goNext : undefined,
  });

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

  return (
    <section
      id="gallery"
      ref={sectionRef}
      data-theme-section="gallery"
      aria-roledescription="carousel"
      aria-label="Photo gallery slider"
      onKeyDown={(event) => {
        if (lightboxOpen) return;
        const tag = (event.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          goNext();
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          goPrev();
        }
      }}
      className="relative bg-[var(--sec-bg,var(--t-surface-alt))] border-t border-[var(--t-border)] py-16 sm:py-22 lg:py-28 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <p className="gallery-entrance font-display font-bold text-xs tracking-[0.14em] uppercase text-[var(--t-accent-text)]">
          04 / {gallery.sectionLabel}
        </p>
        <div className="mx-auto mt-3 max-w-4xl text-center">
          <h2 className="gallery-entrance whitespace-pre-line font-display font-extrabold tracking-[-0.025em] leading-[1.1] text-[clamp(1.9rem,4vw,3.05rem)] text-[var(--t-ink)]">
            {gallery.heading}
          </h2>
          {gallery.intro.trim() && (
            <p className="gallery-entrance mx-auto mt-4 max-w-3xl whitespace-pre-line text-[15.5px] leading-[1.7] text-[var(--t-muted)] text-justify [text-align-last:center]">
              {gallery.intro}
            </p>
          )}
        </div>
      </div>

      {count === 0 || !activeItem ? (
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
          <div className="mt-10 t-card bg-[var(--t-card)] border border-[var(--t-border)] p-8 text-center">
            <p className="font-display font-bold text-lg text-[var(--t-ink)]">
              No gallery photos published yet.
            </p>
            <p className="mt-2 text-sm text-[var(--t-muted)]">
              Upload or add gallery photos in the CMS admin panel under the Gallery tab.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Full-bleed continuous staggered 5:6 gallery marquee */}
          <div
            ref={viewportRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="gallery-entrance relative mt-10 lg:mt-14 w-full overflow-hidden py-2 select-none"
          >
            {/* Subtle edge fade on desktop matching gallery background so peeking cards glide smoothly */}
            {count > 1 && (
              <>
                <div
                  aria-hidden="true"
                  className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 z-10 w-24 xl:w-32 bg-gradient-to-r from-[var(--sec-bg,var(--t-surface-alt))] to-transparent opacity-85"
                />
                <div
                  aria-hidden="true"
                  className="hidden lg:block pointer-events-none absolute inset-y-0 right-0 z-10 w-24 xl:w-32 bg-gradient-to-l from-[var(--sec-bg,var(--t-surface-alt))] to-transparent opacity-85"
                />
              </>
            )}

            <div
              ref={trackRef}
              className={`flex items-start will-change-transform ${
                count === 1 ? 'justify-center px-5' : 'w-max gap-5 xl:gap-6'
              }`}
            >
              {trackEntries.map((entry) => {
                const { item, itemIndex, isLowered, isInteractiveCopy } = entry;
                const isActiveSlide = itemIndex === safeIndex;

                const widthClass =
                  count === 1
                    ? 'w-full max-w-[380px]'
                    : 'w-[calc(100vw-40px)] max-w-[356px] sm:w-[320px] sm:max-w-none md:w-[clamp(256px,42vw,340px)] lg:w-[clamp(248px,23.5vw,440px)]';

                const staggerClass = isLowered ? 'md:pt-9 lg:pt-10' : 'md:pt-0 lg:pt-0';

                return (
                  <article
                    key={entry.key}
                    data-gallery-card=""
                    data-slide-index={itemIndex}
                    aria-hidden={!isInteractiveCopy ? 'true' : undefined}
                    className={`shrink-0 flex flex-col ${widthClass} ${staggerClass}`}
                  >
                    <button
                      type="button"
                      tabIndex={isInteractiveCopy ? 0 : -1}
                      onClick={() => openSlideLightbox(itemIndex)}
                      aria-label={`Open full photo: ${item.title}`}
                      className={`group relative block w-full aspect-[5/6] overflow-hidden text-left bg-[var(--t-dark)] t-card transition-[box-shadow,transform] duration-500 ${
                        isActiveSlide
                          ? 'shadow-[0_24px_52px_rgba(22,36,28,0.18)] ring-1 ring-black/10'
                          : 'shadow-[0_14px_32px_rgba(22,36,28,0.11)] ring-1 ring-black/5 hover:-translate-y-1'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.alt}
                        width={1376}
                        height={768}
                        decoding="async"
                        draggable={false}
                        style={{
                          objectPosition: `${item.focusX ?? 50}% ${item.focusY ?? 50}%`,
                        }}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />

                      {/* Subtle top scrim for pill readability over bright highlights */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#111C16]/45 via-[#111C16]/12 to-transparent"
                      />

                      {/* Top-left editorial pill tag */}
                      <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center rounded-full bg-[#16241C]/68 backdrop-blur-md border border-white/18 px-3 py-1 text-[10.5px] font-display font-bold tracking-[0.07em] uppercase text-[#F5F5EB]">
                          {item.tag || 'Documentation'}
                        </span>
                      </div>
                    </button>

                    {/* Below-card title, 2-line description, and Full View CTA */}
                    <div className="mt-4 px-0.5 flex flex-col">
                      <h3 className="font-display font-extrabold tracking-[-0.025em] leading-[1.2] text-lg xl:text-[1.22rem] text-[var(--t-ink)] truncate">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] xl:text-sm leading-[1.55] text-[var(--t-muted)] line-clamp-2 min-h-[2.7rem]">
                        {item.description.replace(/\s+/g, ' ').trim()}
                      </p>

                      <div className="mt-3.5">
                        <button
                          type="button"
                          tabIndex={isInteractiveCopy ? 0 : -1}
                          onClick={() => openSlideLightbox(itemIndex)}
                          className={`inline-flex items-center justify-center gap-2 t-pill font-display font-bold text-xs px-4.5 min-h-[44px] active:scale-[0.98] transition-colors duration-500 ${
                            isActiveSlide
                              ? 'bg-[var(--t-dark)] hover:bg-[var(--t-dark-hover)] text-[var(--t-on-dark)] shadow-[0_8px_20px_rgba(22,36,28,0.14)]'
                              : 'bg-[var(--t-card)] hover:bg-[var(--t-accent-soft)] border border-[var(--t-border-strong)] text-[var(--t-ink)]'
                          }`}
                        >
                          <ExpandIcon
                            className={`w-3.5 h-3.5 shrink-0 transition-colors duration-500 ${
                              isActiveSlide
                                ? 'text-[var(--t-accent)]'
                                : 'text-[var(--t-accent-text)]'
                            }`}
                          />
                          <span>{gallery.ctaLabel}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Centered navigation controls below slider */}
          {count > 1 && (
            <div className="gallery-entrance mx-auto mt-8 lg:mt-10 max-w-[1320px] px-5 sm:px-8 lg:px-12 flex flex-wrap items-center justify-center gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous gallery photo"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[var(--t-card)] hover:bg-[var(--t-accent-soft)] active:scale-[0.96] border border-[var(--t-border-strong)] text-[var(--t-ink)] transition-colors"
                >
                  <ArrowLeftIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next gallery photo"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[var(--t-card)] hover:bg-[var(--t-accent-soft)] active:scale-[0.96] border border-[var(--t-border-strong)] text-[var(--t-ink)] transition-colors"
                >
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
                {!reducedMotion && (
                  <button
                    type="button"
                    onClick={() => setUserPaused((prev) => !prev)}
                    aria-pressed={userPaused}
                    aria-label={
                      userPaused
                        ? 'Resume automatic gallery slideshow'
                        : 'Pause automatic gallery slideshow'
                    }
                    className="inline-flex items-center justify-center gap-1.5 t-pill bg-[var(--t-card)] hover:bg-[var(--t-accent-soft)] active:scale-[0.96] border border-[var(--t-border-strong)] text-[var(--t-ink)] text-xs font-display font-bold px-4 min-h-[44px] transition-colors"
                  >
                    {userPaused ? (
                      <>
                        <PlayIcon className="w-3.5 h-3.5" />
                        <span>Play</span>
                      </>
                    ) : (
                      <>
                        <PauseIcon className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="flex items-center" role="group" aria-label="Choose slide">
                {items.map((item, idx) => {
                  const isCurrent = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-label={`Show slide ${idx + 1}: ${item.title}`}
                      aria-current={isCurrent ? 'true' : undefined}
                      className="inline-flex items-center justify-center min-w-[44px] min-h-[44px]"
                    >
                      <span
                        className={`block h-2.5 rounded-full transition-all duration-200 ${
                          isCurrent
                            ? 'w-6 bg-[var(--t-dark)]'
                            : 'w-2.5 bg-[var(--t-muted)] opacity-60 hover:opacity-100 hover:bg-[var(--t-accent-text)]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <span className="font-display font-bold text-xs tracking-[0.1em] text-[var(--t-muted)] pl-1">
                {String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
            </div>
          )}
        </>
      )}

      {lightboxOpen && activeItem && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-[80] bg-[#111C16]/88 flex items-center justify-center p-4 sm:p-6"
          role="presentation"
          onClick={closeLightbox}
        >
          <div
            ref={lightboxDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-lightbox-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[920px] max-h-[92vh] overflow-y-auto t-card bg-[var(--t-card)] text-[var(--t-ink)] border border-[var(--t-border)] shadow-[0_28px_72px_rgba(0,0,0,0.45)] flex flex-col"
          >
            <div className="shrink-0 sticky top-0 z-10 flex items-center justify-between gap-3 bg-[var(--t-card)] border-b border-[var(--t-border)] px-5 sm:px-7 py-3.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center rounded-lg bg-[var(--t-accent-soft)] px-3 py-1 text-xs font-display font-bold text-[var(--t-on-accent-soft)]">
                  {String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                </span>
                {activeItem.tag && (
                  <span className="text-xs font-display font-bold uppercase tracking-[0.12em] text-[var(--t-accent-text)]">
                    {activeItem.tag}
                  </span>
                )}
              </div>
              <button
                ref={lightboxCloseRef}
                type="button"
                onClick={closeLightbox}
                aria-label="Close photo preview"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[var(--t-border)] text-[var(--t-ink)] hover:bg-[var(--t-canvas-soft)] transition-colors shrink-0"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Full uncropped original photo stage above description */}
            <div className="shrink-0 w-full bg-[var(--t-dark-deep)] px-4 py-5 sm:px-6 sm:py-6 flex items-center justify-center min-h-[240px] overflow-hidden">
              <img
                src={activeItem.image}
                alt={activeItem.alt}
                width={1376}
                height={768}
                className="max-h-[56vh] w-auto max-w-full object-contain rounded-xl block"
              />
            </div>

            <div className="shrink-0 p-6 sm:p-8 flex flex-col gap-6">
              <div>
                <h3
                  id="gallery-lightbox-title"
                  className="font-display font-extrabold text-2xl sm:text-3xl leading-tight text-[var(--t-ink)]"
                >
                  {activeItem.title}
                </h3>

                <div className="mt-4 space-y-4 text-[15px] leading-[1.75] text-[var(--t-muted)]">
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
                <div className="pt-5 border-t border-[var(--t-border)] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={goPrev}
                    className="inline-flex items-center justify-center gap-2 t-pill border border-[var(--t-border-strong)] hover:bg-[var(--t-canvas-soft)] text-[var(--t-ink)] font-semibold text-sm px-4 min-h-[44px] transition-colors"
                  >
                    <ArrowLeftIcon className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex items-center justify-center gap-2 t-pill bg-[var(--t-accent)] hover:bg-[var(--t-accent-hover)] text-[var(--t-on-accent)] font-display font-bold text-sm px-5 min-h-[44px] transition-colors"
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
