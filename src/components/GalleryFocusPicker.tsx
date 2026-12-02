import { useRef, useState } from 'react';

interface GalleryFocusPickerProps {
  slideId: string;
  image: string;
  alt: string;
  focusX: number;
  focusY: number;
  onChange: (nextX: number, nextY: number) => void;
}

const TARGET_RATIO = 5 / 6;
const RATIO_EPSILON = 0.03;

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function GalleryFocusPicker({
  slideId,
  image,
  alt,
  focusX,
  focusY,
  onChange,
}: GalleryFocusPickerProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const dragOriginRef = useRef<{
    clientX: number;
    clientY: number;
    startX: number;
    startY: number;
    overflowX: number;
    overflowY: number;
  } | null>(null);

  const [dragging, setDragging] = useState(false);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);

  const ratio = naturalSize && naturalSize.h > 0 ? naturalSize.w / naturalSize.h : null;
  const panAxis: 'horizontal' | 'vertical' | 'none' =
    ratio === null
      ? 'horizontal'
      : ratio > TARGET_RATIO + RATIO_EPSILON
        ? 'horizontal'
        : ratio < TARGET_RATIO - RATIO_EPSILON
          ? 'vertical'
          : 'none';

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (panAxis === 'none') return;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    const effectiveRatio = ratio ?? 16 / 9;
    let overflowX = 0;
    let overflowY = 0;

    if (effectiveRatio > TARGET_RATIO) {
      const renderedWidth = rect.height * effectiveRatio;
      overflowX = Math.max(1, renderedWidth - rect.width);
    } else if (effectiveRatio < TARGET_RATIO) {
      const renderedHeight = rect.width / effectiveRatio;
      overflowY = Math.max(1, renderedHeight - rect.height);
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    dragOriginRef.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      startX: focusX,
      startY: focusY,
      overflowX,
      overflowY,
    };
    setDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const origin = dragOriginRef.current;
    if (!dragging || !origin) return;

    const deltaX = event.clientX - origin.clientX;
    const deltaY = event.clientY - origin.clientY;

    // Natural 1:1 hand-panning: dragging photo right reveals its left side (smaller X%)
    const nextX =
      panAxis === 'horizontal'
        ? clampPercent(origin.startX - (deltaX / origin.overflowX) * 100)
        : 50;
    const nextY =
      panAxis === 'vertical'
        ? clampPercent(origin.startY - (deltaY / origin.overflowY) * 100)
        : 50;

    if (nextX !== focusX || nextY !== focusY) {
      onChange(nextX, nextY);
    }
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragOriginRef.current = null;
    setDragging(false);
  };

  const presets =
    panAxis === 'vertical'
      ? [
          { label: 'Top', x: 50, y: 0, active: Math.abs(focusY - 0) <= 5 },
          { label: 'Center', x: 50, y: 50, active: Math.abs(focusY - 50) <= 5 },
          { label: 'Bottom', x: 50, y: 100, active: Math.abs(focusY - 100) <= 5 },
        ]
      : [
          { label: 'Left', x: 0, y: 50, active: Math.abs(focusX - 0) <= 5 },
          { label: 'Center', x: 50, y: 50, active: Math.abs(focusX - 50) <= 5 },
          { label: 'Right', x: 100, y: 50, active: Math.abs(focusX - 100) <= 5 },
        ];

  return (
    <div className="space-y-3" data-focus-picker={slideId}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-display font-bold uppercase tracking-[0.06em] text-[#476208]">
          Card Preview (5:6)
        </span>
        {image.trim() && panAxis === 'none' && (
          <span className="text-[11px] font-semibold text-[#476208]">Exact fit</span>
        )}
      </div>

      {image.trim() ? (
        <div
          ref={frameRef}
          role="presentation"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={`relative overflow-hidden rounded-2xl bg-[#1C3325] aspect-[5/6] max-w-[244px] mx-auto w-full select-none touch-none border border-[#C7CBB7] ${
            panAxis === 'none'
              ? 'cursor-default'
              : dragging
                ? 'cursor-grabbing ring-2 ring-[#476208]'
                : 'cursor-grab'
          }`}
        >
          <img
            src={image}
            alt={alt}
            onLoad={(e) => {
              const el = e.currentTarget;
              if (el.naturalWidth > 0 && el.naturalHeight > 0) {
                setNaturalSize({ w: el.naturalWidth, h: el.naturalHeight });
              }
            }}
            style={{ objectPosition: `${focusX}% ${focusY}%` }}
            draggable={false}
            className="w-full h-full object-cover pointer-events-none block"
          />

          {/* Show subtle alignment guides only while actively dragging */}
          {panAxis !== 'none' && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity duration-150 ${
                dragging ? 'opacity-55' : 'opacity-0'
              }`}
            >
              <div className="absolute inset-y-0 left-1/3 w-px bg-white/70" />
              <div className="absolute inset-y-0 left-2/3 w-px bg-white/70" />
              <div className="absolute inset-x-0 top-1/3 h-px bg-white/70" />
              <div className="absolute inset-x-0 top-2/3 h-px bg-white/70" />
            </div>
          )}

          {/* Compact floating drag hint that fades out once dragging */}
          {panAxis !== 'none' && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-3 bottom-3 flex justify-center transition-opacity duration-150 ${
                dragging ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <span className="rounded-full bg-[#16241C]/72 backdrop-blur-sm border border-white/15 px-3 py-1 text-[11px] font-semibold text-[#F5F5EB]">
                Drag photo to position
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-[#C7CBB7] bg-[#ECECE0] aspect-[5/6] max-w-[244px] mx-auto w-full flex flex-col items-center justify-center p-4 text-center">
          <span className="text-xs font-display font-bold text-[#47524C]">No photo yet</span>
          <span className="mt-1 text-[11px] text-[#505C55]">
            Upload or paste a photo to preview
          </span>
        </div>
      )}

      {image.trim() && panAxis !== 'none' && (
        <div
          role="group"
          aria-label="Quick photo position presets"
          className="max-w-[244px] mx-auto grid grid-cols-3 gap-1.5 rounded-xl bg-white border border-[#DCDDCC] p-1"
        >
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              aria-pressed={preset.active}
              onClick={() => onChange(preset.x, preset.y)}
              className={`rounded-lg text-xs font-display font-bold min-h-[44px] transition-colors ${
                preset.active
                  ? 'bg-[#16241C] text-[#F5F5EB]'
                  : 'text-[#1A1F25] hover:bg-[#ECECE0]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
