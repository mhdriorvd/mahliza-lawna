import { useEffect, useMemo, useState } from 'react';
import type { PortfolioIconId } from '../types/cms';
import { HEX_COLOR_RE, normalizeHexColor, pickContrastColor } from '../utils/theme';
import {
  CloseIcon,
  PORTFOLIO_ICON_CATEGORIES,
  PORTFOLIO_ICON_OPTIONS,
  PortfolioIcon,
  type PortfolioIconCategory,
} from './Icons';

interface HeroCardIconPickerProps {
  cardId: string;
  cardIndex: number;
  selectedIcon: PortfolioIconId;
  iconBg?: string;
  iconColor?: string;
  themeAccent: string;
  themeInk: string;
  onChange: (patch: { icon?: PortfolioIconId; iconBg?: string; iconColor?: string }) => void;
}

const ICON_COLOR_SWATCHES: { label: string; bg: string; fg: string }[] = [
  { label: 'Theme Auto', bg: '', fg: '' },
  { label: 'Lime / Dark', bg: '#BFF16A', fg: '#1A1F25' },
  { label: 'Forest / Lime', bg: '#16241C', fg: '#BFF16A' },
  { label: 'Navy / Gold', bg: '#101E36', fg: '#E7B94E' },
  { label: 'Terracotta', bg: '#C85A38', fg: '#FFFFFF' },
  { label: 'Royal Blue', bg: '#1D4ED8', fg: '#FFFFFF' },
  { label: 'Plum / Rose', bg: '#2C1628', fg: '#F3B6D4' },
];

interface InlineHexInputProps {
  id: string;
  label: string;
  value: string;
  fallbackHex: string;
  placeholder: string;
  onChange: (next: string) => void;
}

function InlineHexInput({
  id,
  label,
  value,
  fallbackHex,
  placeholder,
  onChange,
}: InlineHexInputProps) {
  const [text, setText] = useState(value);

  useEffect(() => {
    setText(value);
  }, [value]);

  const trimmed = text.trim();
  const candidate = trimmed && !trimmed.startsWith('#') ? `#${trimmed}` : trimmed;
  const isInvalid = Boolean(trimmed) && !HEX_COLOR_RE.test(candidate);
  const pickerColor = normalizeHexColor(value, normalizeHexColor(fallbackHex, '#BFF16A'));

  return (
    <div className="rounded-xl bg-white border border-[#DCDDCC] p-2.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[11px] font-bold text-[#1A1F25]">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => {
              setText('');
              onChange('');
            }}
            aria-label={`Reset ${label}`}
            className="inline-flex items-center gap-0.5 rounded-full border border-[#DCDDCC] hover:bg-[#F5F5EB] px-2 min-h-[26px] text-[10px] font-semibold text-[#47524C]"
          >
            <CloseIcon className="w-2.5 h-2.5" />
            <span>Auto</span>
          </button>
        )}
      </div>

      <div className="mt-1.5 flex items-center gap-2">
        <label
          className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#CFD2BF] overflow-hidden shrink-0 cursor-pointer"
          style={{ backgroundColor: pickerColor }}
          title={`Pick ${label}`}
        >
          <span className="sr-only">Pick {label}</span>
          <input
            type="color"
            value={pickerColor}
            onChange={(e) => {
              const next = normalizeHexColor(e.target.value, pickerColor);
              setText(next);
              onChange(next);
            }}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
          />
        </label>

        <input
          id={id}
          type="text"
          spellCheck={false}
          autoComplete="off"
          value={text}
          placeholder={placeholder}
          onChange={(e) => {
            const raw = e.target.value;
            setText(raw);
            if (!raw.trim()) {
              onChange('');
              return;
            }
            const normalized = normalizeHexColor(raw);
            if (normalized) onChange(normalized);
          }}
          onBlur={() => {
            if (!text.trim()) {
              setText('');
              onChange('');
              return;
            }
            const normalized = normalizeHexColor(text);
            if (normalized) {
              setText(normalized);
              onChange(normalized);
            } else {
              setText(value);
            }
          }}
          className={`w-full rounded-lg border bg-[#FAF9F2] px-2.5 min-h-[38px] font-mono text-xs uppercase tracking-wider text-[#1A1F25] placeholder:normal-case placeholder:tracking-normal placeholder:font-sans placeholder:text-[11px] placeholder:text-[#6B756F] ${
            isInvalid ? 'border-[#9E2A2B]' : 'border-[#CFD2BF]'
          }`}
        />
      </div>
    </div>
  );
}

export function HeroCardIconPicker({
  cardId,
  cardIndex,
  selectedIcon,
  iconBg = '',
  iconColor = '',
  themeAccent,
  themeInk,
  onChange,
}: HeroCardIconPickerProps) {
  const [category, setCategory] = useState<PortfolioIconCategory>('all');
  const [query, setQuery] = useState('');

  const resolvedBg = normalizeHexColor(iconBg, normalizeHexColor(themeAccent, '#BFF16A'));
  const autoContrastFg = pickContrastColor(resolvedBg, normalizeHexColor(themeInk, '#1A1F25'), '#FFFFFF');
  const resolvedFg = normalizeHexColor(iconColor, autoContrastFg);

  const selectedMeta =
    PORTFOLIO_ICON_OPTIONS.find((item) => item.id === selectedIcon) ?? PORTFOLIO_ICON_OPTIONS[0];

  const filteredIcons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PORTFOLIO_ICON_OPTIONS.filter((opt) => {
      if (category !== 'all' && opt.category !== category) return false;
      if (!q) return true;
      return (
        opt.label.toLowerCase().includes(q) ||
        opt.id.toLowerCase().includes(q) ||
        opt.keywords.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.08)] shrink-0"
            style={{ backgroundColor: resolvedBg, color: resolvedFg }}
          >
            <PortfolioIcon name={selectedIcon} className="w-5 h-5" />
          </span>
          <div>
            <p className="text-xs font-bold text-[#1A1F25]">
              Card Icon &amp; Badge Color ({PORTFOLIO_ICON_OPTIONS.length} Icons)
            </p>
            <p className="text-[11px] text-[#505C55]">
              Selected: <strong className="text-[#1A1F25]">{selectedMeta.label}</strong> ·{' '}
              {iconBg || iconColor ? 'Custom hex colors active' : 'Following Theme Accent'}
            </p>
          </div>
        </div>

        {(iconBg || iconColor) && (
          <button
            type="button"
            onClick={() => onChange({ iconBg: '', iconColor: '' })}
            className="rounded-full border border-[#CFD2BF] bg-white hover:bg-[#ECECE0] text-[#47524C] text-[11px] font-semibold px-3 min-h-[34px]"
          >
            Reset to Theme Color
          </button>
        )}
      </div>

      {/* Quick Swatches + Hex Pickers */}
      <div className="rounded-xl bg-[#FAF9F2] border border-[#E2E4D7] p-3 space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-[#47524C] mr-1">Quick Colors:</span>
          {ICON_COLOR_SWATCHES.map((swatch) => {
            const isAuto = !swatch.bg && !swatch.fg;
            const active =
              (iconBg || '') === swatch.bg && (iconColor || '') === swatch.fg;
            const previewSwatchBg = swatch.bg || normalizeHexColor(themeAccent, '#BFF16A');
            const previewSwatchFg =
              swatch.fg || pickContrastColor(previewSwatchBg, '#1A1F25', '#FFFFFF');
            return (
              <button
                key={swatch.label}
                type="button"
                onClick={() => onChange({ iconBg: swatch.bg, iconColor: swatch.fg })}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 min-h-[32px] text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-[#16241C] bg-[#DEF4B4] text-[#1A1F25]'
                    : 'border-[#DCDDCC] bg-white hover:border-[#476208] text-[#1A1F25]'
                }`}
              >
                <span
                  className="inline-flex items-center justify-center w-4 h-4 rounded-full border border-black/15"
                  style={{ backgroundColor: previewSwatchBg, color: previewSwatchFg }}
                  aria-hidden="true"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: previewSwatchFg }}
                  />
                </span>
                <span>{isAuto ? 'Theme Auto' : swatch.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <InlineHexInput
            id={`hero-card-icon-bg-${cardId}`}
            label="Icon Badge Background (Hex)"
            value={iconBg}
            fallbackHex={resolvedBg}
            placeholder={`Theme accent (${normalizeHexColor(themeAccent, '#BFF16A')})`}
            onChange={(next) => onChange({ iconBg: next })}
          />
          <InlineHexInput
            id={`hero-card-icon-fg-${cardId}`}
            label="Icon Stroke Color (Hex)"
            value={iconColor}
            fallbackHex={resolvedFg}
            placeholder={`Auto contrast (${autoContrastFg})`}
            onChange={(next) => onChange({ iconColor: next })}
          />
        </div>
      </div>

      {/* Category Filter + Search */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {PORTFOLIO_ICON_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`rounded-full px-3 min-h-[34px] text-[11px] font-bold transition-colors ${
                  active
                    ? 'bg-[#16241C] text-[#F5F5EB]'
                    : 'bg-white border border-[#DCDDCC] text-[#47524C] hover:text-[#1A1F25]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search icon (code, law, photo...)"
          aria-label={`Search icons for hero card ${cardIndex + 1}`}
          className="w-full sm:w-56 rounded-xl border border-[#CFD2BF] bg-white px-3 min-h-[36px] text-xs text-[#1A1F25]"
        />
      </div>

      {/* Scrollable 48-Icon Grid */}
      {filteredIcons.length === 0 ? (
        <p className="rounded-xl bg-white border border-dashed border-[#CFD2BF] p-4 text-xs text-[#505C55] text-center">
          No icons match &quot;{query}&quot;. Try another keyword or switch category to All.
        </p>
      ) : (
        <div
          role="group"
          aria-label={`Choose icon for hero card ${cardIndex + 1}`}
          className="max-h-[256px] overflow-y-auto pr-1 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2"
        >
          {filteredIcons.map((option) => {
            const isSelected = selectedIcon === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChange({ icon: option.id })}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2 min-h-[66px] text-center transition-colors ${
                  isSelected
                    ? 'border-[#16241C] bg-[#DEF4B4] text-[#1A1F25] ring-1 ring-[#16241C]'
                    : 'border-[#D8DAC8] bg-white hover:bg-[#FAF9F2] text-[#47524C]'
                }`}
              >
                <span
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg"
                  style={{ backgroundColor: resolvedBg, color: resolvedFg }}
                >
                  <PortfolioIcon name={option.id} className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-semibold leading-tight text-[#1A1F25]">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
