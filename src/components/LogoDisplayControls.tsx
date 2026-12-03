import { useState } from 'react';
import type {
  LogoBgMode,
  LogoDisplayStyle,
  LogoFitMode,
  LogoPadding,
  LogoShape,
  LogoSizePreset,
} from '../types/cms';
import { hasCustomLogoStyle } from '../utils/logoStyle';

interface LogoDisplayControlsProps {
  idPrefix: string;
  value?: LogoDisplayStyle;
  context: 'software' | 'education';
  onChange: (next?: LogoDisplayStyle) => void;
}

const SIZE_OPTIONS: { id: LogoSizePreset; label: string }[] = [
  { id: 'sm', label: 'Small' },
  { id: 'md', label: 'Medium' },
  { id: 'lg', label: 'Large' },
];

const SHAPE_OPTIONS: { id: LogoShape; label: string }[] = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'square', label: 'Square' },
  { id: 'none', label: 'No Frame' },
];

const BG_OPTIONS: { id: LogoBgMode; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'white', label: 'White' },
  { id: 'transparent', label: 'Transparent' },
  { id: 'dark', label: 'Dark' },
];

const FIT_OPTIONS: { id: LogoFitMode; label: string }[] = [
  { id: 'contain', label: 'Contain (Full)' },
  { id: 'cover', label: 'Cover (Fill)' },
];

const PADDING_OPTIONS: { id: LogoPadding; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'sm', label: 'Tight' },
  { id: 'md', label: 'Normal' },
];

export function LogoDisplayControls({
  idPrefix,
  value,
  context,
  onChange,
}: LogoDisplayControlsProps) {
  const [open, setOpen] = useState(false);
  const isCustom = hasCustomLogoStyle(value);

  const currentSize = value?.size ?? 'md';
  const currentShape = value?.shape ?? 'rounded';
  const currentBg = value?.bg ?? 'auto';
  const currentFit = value?.fit ?? 'contain';
  const currentPadding = value?.padding ?? (context === 'education' ? 'md' : 'sm');
  const currentZoom = typeof value?.zoom === 'number' ? value.zoom : 100;

  const patch = (partial: Partial<LogoDisplayStyle>) => {
    onChange({
      ...(value ?? {}),
      ...partial,
    });
  };

  return (
    <div className="rounded-xl border border-[#E2E4D7] bg-[#FAF9F2]">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#1A1F25] hover:text-[#476208] min-h-[36px]"
        >
          <span>Logo Display Settings</span>
          {isCustom && (
            <span className="rounded-full bg-[#DEF4B4] px-2 py-0.5 text-[10px] font-bold text-[#1A1F25]">
              Custom
            </span>
          )}
          <span className="text-[11px] font-semibold text-[#476208]">
            {open ? '(Hide)' : '(Adjust size, shape, bg, zoom)'}
          </span>
        </button>

        {isCustom && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="rounded-full border border-[#CFD2BF] bg-white hover:bg-[#ECECE0] text-[#47524C] text-[11px] font-semibold px-2.5 min-h-[32px]"
          >
            Reset Logo Style
          </button>
        )}
      </div>

      {open && (
        <div className="border-t border-[#E2E4D7] p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-white rounded-b-xl">
          <div>
            <label htmlFor={`${idPrefix}-size`} className="block text-[11px] font-bold text-[#47524C]">
              Box Size
            </label>
            <select
              id={`${idPrefix}-size`}
              value={currentSize}
              onChange={(e) => patch({ size: e.target.value as LogoSizePreset })}
              className="mt-1 w-full rounded-lg border border-[#CFD2BF] bg-[#FAF9F2] px-2.5 min-h-[38px] text-xs font-semibold text-[#1A1F25]"
            >
              {SIZE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-shape`} className="block text-[11px] font-bold text-[#47524C]">
              Frame Shape
            </label>
            <select
              id={`${idPrefix}-shape`}
              value={currentShape}
              onChange={(e) => patch({ shape: e.target.value as LogoShape })}
              className="mt-1 w-full rounded-lg border border-[#CFD2BF] bg-[#FAF9F2] px-2.5 min-h-[38px] text-xs font-semibold text-[#1A1F25]"
            >
              {SHAPE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-bg`} className="block text-[11px] font-bold text-[#47524C]">
              Background
            </label>
            <select
              id={`${idPrefix}-bg`}
              value={currentBg}
              onChange={(e) => patch({ bg: e.target.value as LogoBgMode })}
              className="mt-1 w-full rounded-lg border border-[#CFD2BF] bg-[#FAF9F2] px-2.5 min-h-[38px] text-xs font-semibold text-[#1A1F25]"
            >
              {BG_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-fit`} className="block text-[11px] font-bold text-[#47524C]">
              Image Fit
            </label>
            <select
              id={`${idPrefix}-fit`}
              value={currentFit}
              onChange={(e) => patch({ fit: e.target.value as LogoFitMode })}
              className="mt-1 w-full rounded-lg border border-[#CFD2BF] bg-[#FAF9F2] px-2.5 min-h-[38px] text-xs font-semibold text-[#1A1F25]"
            >
              {FIT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-padding`} className="block text-[11px] font-bold text-[#47524C]">
              Inner Padding
            </label>
            <select
              id={`${idPrefix}-padding`}
              value={currentPadding}
              onChange={(e) => patch({ padding: e.target.value as LogoPadding })}
              className="mt-1 w-full rounded-lg border border-[#CFD2BF] bg-[#FAF9F2] px-2.5 min-h-[38px] text-xs font-semibold text-[#1A1F25]"
            >
              {PADDING_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`${idPrefix}-zoom`} className="block text-[11px] font-bold text-[#47524C]">
                Logo Zoom
              </label>
              <span className="font-mono text-[11px] font-bold text-[#1A1F25]">{currentZoom}%</span>
            </div>
            <input
              id={`${idPrefix}-zoom`}
              type="range"
              min={70}
              max={160}
              step={5}
              value={currentZoom}
              onChange={(e) => patch({ zoom: Number(e.target.value) })}
              className="mt-2.5 w-full accent-[#476208] cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
}
