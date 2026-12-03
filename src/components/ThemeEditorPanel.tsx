import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  PortfolioTheme,
  SectionColorOverrides,
  ThemeRadiusStyle,
  ThemeSectionKey,
} from '../types/cms';
import {
  BODY_FONT_OPTIONS,
  buildGoogleFontsUrl,
  buildThemeCss,
  contrastRatio,
  DEFAULT_PORTFOLIO_THEME,
  DEFAULT_THEME_SECTIONS,
  DISPLAY_FONT_OPTIONS,
  HEX_COLOR_RE,
  mixHex,
  normalizeHexColor,
  pickContrastColor,
  SAFE_FONT_NAME_RE,
  THEME_PRESETS,
  THEME_SECTION_KEYS,
  THEME_SECTION_META,
} from '../utils/theme';
import { ArrowRightIcon, CheckIcon, CloseIcon } from './Icons';

interface ThemeEditorPanelProps {
  theme: PortfolioTheme;
  previewName: string;
  onChange: (nextTheme: PortfolioTheme) => void;
  onResetNotice?: () => void;
}

type GlobalColorKey = keyof PortfolioTheme['colors'];
type SectionOverrideKey = keyof SectionColorOverrides;
type PreviewScope = 'overview' | ThemeSectionKey;

const GLOBAL_COLOR_FIELDS: {
  key: GlobalColorKey;
  label: string;
  hint: string;
}[] = [
  {
    key: 'canvas',
    label: 'Main Background',
    hint: 'Primary page canvas (Hero, Personal, Experience).',
  },
  {
    key: 'surfaceAlt',
    label: 'Alternate Band Background',
    hint: 'Tinted bands for Education and Gallery sections.',
  },
  {
    key: 'card',
    label: 'Light Card Surface',
    hint: 'Floating cards, navbar pill, and inquiry form.',
  },
  {
    key: 'dark',
    label: 'Dark Panel & Footer',
    hint: 'Contact band, Footer, and dark highlight cards.',
  },
  {
    key: 'accent',
    label: 'Primary Accent / CTA',
    hint: 'Main buttons, active highlights, and badges.',
  },
  {
    key: 'accentText',
    label: 'Accent Label Text',
    hint: 'Section labels like 01 / PERSONAL on light backgrounds.',
  },
  {
    key: 'ink',
    label: 'Primary Heading & Text',
    hint: 'Main display headings and primary readable copy.',
  },
  {
    key: 'muted',
    label: 'Secondary / Body Text',
    hint: 'Paragraph copy, dates, metadata, and captions.',
  },
];

const RADIUS_OPTIONS: {
  id: ThemeRadiusStyle;
  label: string;
  caption: string;
  boxClass: string;
}[] = [
  {
    id: 'rounded',
    label: 'Rounded',
    caption: 'Soft organic cards & pill buttons (Original)',
    boxClass: 'rounded-xl',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    caption: 'Modern medium corners for corporate profiles',
    boxClass: 'rounded-md',
  },
  {
    id: 'sharp',
    label: 'Sharp',
    caption: 'Crisp editorial edges & clean studio geometry',
    boxClass: 'rounded-[2px]',
  },
];

const SECTION_OVERRIDE_FIELDS: {
  key: SectionOverrideKey;
  label: string;
  navbarLabel?: string;
  hint: string;
}[] = [
  {
    key: 'bg',
    label: 'Section Background',
    navbarLabel: 'Navbar Pill Background',
    hint: 'Outer section backdrop (or navbar pill fill).',
  },
  {
    key: 'heading',
    label: 'Heading / Primary Text',
    navbarLabel: 'Nav Link Text',
    hint: 'Main titles, labels, and prominent links.',
  },
  {
    key: 'body',
    label: 'Body / Secondary Text',
    hint: 'Paragraphs, metadata, and supporting text.',
  },
  {
    key: 'surface',
    label: 'Card / Inner Surface',
    hint: 'Cards, inner panels, and borders inside this section.',
  },
  {
    key: 'accent',
    label: 'Accent / Highlight / Button',
    hint: 'Buttons, active states, dots, and accent tags.',
  },
];

function cloneEmptySections(): Record<ThemeSectionKey, SectionColorOverrides> {
  return {
    navbar: {},
    hero: {},
    personal: {},
    education: {},
    experience: {},
    gallery: {},
    contact: {},
    footer: {},
  };
}

function countOverrides(ov?: SectionColorOverrides): number {
  if (!ov) return 0;
  return Object.values(ov).filter((val) => Boolean(val && val.trim())).length;
}

function getSectionFallbackColors(
  theme: PortfolioTheme,
  sectionKey: ThemeSectionKey,
): Record<SectionOverrideKey, string> {
  const c = theme.colors;
  const isDark = Boolean(THEME_SECTION_META[sectionKey].isDarkDefault);
  const onDark = pickContrastColor(c.dark, c.ink, '#F5F5EB');

  if (isDark) {
    return {
      bg: sectionKey === 'footer' ? mixHex(c.dark, '#000000', 0.22) : c.dark,
      heading: onDark,
      body: mixHex(onDark, c.dark, 0.22),
      surface: mixHex(c.dark, '#FFFFFF', 0.06),
      accent: c.accent,
    };
  }

  const defaultBg =
    sectionKey === 'navbar'
      ? c.card
      : sectionKey === 'education' || sectionKey === 'gallery'
        ? c.surfaceAlt
        : c.canvas;

  return {
    bg: defaultBg,
    heading: c.ink,
    body: c.muted,
    surface: c.card,
    accent: c.accent,
  };
}

interface HexColorFieldProps {
  id: string;
  label: string;
  hint: string;
  value: string;
  fallbackColor: string;
  optional?: boolean;
  onChange: (nextHex: string) => void;
}

function HexColorField({
  id,
  label,
  hint,
  value,
  fallbackColor,
  optional = false,
  onChange,
}: HexColorFieldProps) {
  const [textValue, setTextValue] = useState(value);

  useEffect(() => {
    setTextValue(value);
  }, [value]);

  const trimmed = textValue.trim();
  const candidate = trimmed && !trimmed.startsWith('#') ? `#${trimmed}` : trimmed;
  const isInvalid = Boolean(trimmed) && !HEX_COLOR_RE.test(candidate);
  const pickerHex = normalizeHexColor(value, normalizeHexColor(fallbackColor, '#16241C'));

  const handleTextChange = (raw: string) => {
    setTextValue(raw);
    const cleaned = raw.trim();
    if (!cleaned) {
      if (optional) onChange('');
      return;
    }
    const normalized = normalizeHexColor(cleaned);
    if (normalized) {
      onChange(normalized);
    }
  };

  const handleBlur = () => {
    const cleaned = textValue.trim();
    if (!cleaned) {
      if (optional) {
        setTextValue('');
        onChange('');
      } else {
        setTextValue(value);
      }
      return;
    }
    const normalized = normalizeHexColor(cleaned);
    if (normalized) {
      setTextValue(normalized);
      onChange(normalized);
    } else {
      setTextValue(value);
    }
  };

  return (
    <div className="rounded-xl bg-white border border-[#DCDDCC] p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <label htmlFor={id} className="block text-xs font-bold text-[#1A1F25]">
            {label}
          </label>
          <p className="mt-0.5 text-[11px] leading-snug text-[#505C55]">{hint}</p>
        </div>
        {optional && value && (
          <button
            type="button"
            onClick={() => {
              setTextValue('');
              onChange('');
            }}
            aria-label={`Clear custom ${label}`}
            className="inline-flex items-center gap-1 rounded-full border border-[#DCDDCC] hover:bg-[#F5F5EB] px-2.5 min-h-[32px] text-[11px] font-semibold text-[#47524C] hover:text-[#1A1F25] shrink-0"
          >
            <CloseIcon className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        <label
          className="relative inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#CFD2BF] overflow-hidden shrink-0 cursor-pointer shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]"
          style={{ backgroundColor: pickerHex }}
          title={`Pick color for ${label}`}
        >
          <span className="sr-only">Pick {label}</span>
          <input
            type="color"
            value={pickerHex}
            onChange={(e) => {
              const next = normalizeHexColor(e.target.value, pickerHex);
              setTextValue(next);
              onChange(next);
            }}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
          />
          {optional && !value && (
            <span
              className="pointer-events-none text-[10px] font-bold px-1 rounded bg-white/85 text-[#1A1F25]"
              aria-hidden="true"
            >
              Auto
            </span>
          )}
        </label>

        <input
          id={id}
          type="text"
          spellCheck={false}
          autoComplete="off"
          value={textValue}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={optional ? `Follow global (${pickerHex})` : '#RRGGBB'}
          aria-invalid={isInvalid || undefined}
          className={`w-full rounded-xl border bg-[#FAF9F2] px-3 min-h-[44px] font-mono text-sm uppercase tracking-wider text-[#1A1F25] placeholder:normal-case placeholder:tracking-normal placeholder:font-sans placeholder:text-xs placeholder:text-[#6B756F] ${
            isInvalid ? 'border-[#9E2A2B]' : 'border-[#CFD2BF] focus:border-[#476208]'
          }`}
        />
      </div>

      {isInvalid && (
        <p className="mt-1.5 text-[11px] font-semibold text-[#9E2A2B]">
          Enter a valid hex code like #16241C or #FFF.
        </p>
      )}
    </div>
  );
}

export function ThemeEditorPanel({
  theme,
  previewName,
  onChange,
  onResetNotice,
}: ThemeEditorPanelProps) {
  const [previewScope, setPreviewScope] = useState<PreviewScope>('overview');
  const [clearOverridesOnPreset, setClearOverridesOnPreset] = useState(true);
  const [confirmResetTheme, setConfirmResetTheme] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<ThemeSectionKey, boolean>>({
    navbar: false,
    hero: false,
    personal: false,
    education: false,
    experience: false,
    gallery: false,
    contact: false,
    footer: false,
  });
  const previewCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const href = buildGoogleFontsUrl(theme.displayFont, theme.bodyFont);
    let linkEl = document.getElementById('cms-preview-theme-fonts') as HTMLLinkElement | null;
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.id = 'cms-preview-theme-fonts';
      linkEl.rel = 'stylesheet';
      document.head.appendChild(linkEl);
    }
    if (linkEl.href !== href) {
      linkEl.href = href;
    }

    return () => {
      const existing = document.getElementById('cms-preview-theme-fonts');
      if (existing) existing.remove();
    };
  }, [theme.displayFont, theme.bodyFont]);

  const previewCss = useMemo(() => {
    const scopedVars = buildThemeCss(theme, '.theme-live-preview');
    return `${scopedVars}\n.theme-live-preview {\n  font-family: var(--font-sans);\n  background-color: var(--t-canvas);\n  color: var(--t-ink);\n}\n.theme-live-preview :where(h1, h2, h3, h4),\n.theme-live-preview .font-display {\n  font-family: var(--font-display);\n}`;
  }, [theme]);

  const totalSectionOverrides = useMemo(
    () =>
      THEME_SECTION_KEYS.reduce(
        (sum, key) => sum + countOverrides(theme.sections[key]),
        0,
      ),
    [theme.sections],
  );

  const contrastChecks = useMemo(() => {
    const c = theme.colors;
    const onAccent = pickContrastColor(c.accent, c.ink, '#FFFFFF');
    const onDark = pickContrastColor(c.dark, c.ink, '#F5F5EB');
    return [
      {
        label: 'Heading / Canvas',
        ratio: contrastRatio(c.ink, c.canvas),
        minPass: 4.5,
      },
      {
        label: 'Body / Canvas',
        ratio: contrastRatio(c.muted, c.canvas),
        minPass: 4.5,
      },
      {
        label: 'Accent Label / Canvas',
        ratio: contrastRatio(c.accentText, c.canvas),
        minPass: 4.5,
      },
      {
        label: 'CTA Text / Accent',
        ratio: contrastRatio(onAccent, c.accent),
        minPass: 4.5,
      },
      {
        label: 'Text / Dark Panel',
        ratio: contrastRatio(onDark, c.dark),
        minPass: 4.5,
      },
    ];
  }, [theme.colors]);

  const updateGlobalColor = (key: GlobalColorKey, nextHex: string) => {
    onChange({
      ...theme,
      colors: {
        ...theme.colors,
        [key]: nextHex,
      },
    });
  };

  const updateSectionOverride = (
    sectionKey: ThemeSectionKey,
    fieldKey: SectionOverrideKey,
    nextHex: string,
  ) => {
    const currentSection = { ...(theme.sections[sectionKey] ?? {}) };
    if (!nextHex) {
      delete currentSection[fieldKey];
    } else {
      currentSection[fieldKey] = nextHex;
    }

    onChange({
      ...theme,
      sections: {
        ...theme.sections,
        [sectionKey]: currentSection,
      },
    });
  };

  const resetSection = (sectionKey: ThemeSectionKey) => {
    onChange({
      ...theme,
      sections: {
        ...theme.sections,
        [sectionKey]: {},
      },
    });
  };

  const resetAllOverrides = () => {
    onChange({
      ...theme,
      sections: cloneEmptySections(),
    });
  };

  const resetAllToDefault = () => {
    onChange({
      ...DEFAULT_PORTFOLIO_THEME,
      colors: { ...DEFAULT_PORTFOLIO_THEME.colors },
      sections: { ...DEFAULT_THEME_SECTIONS, ...cloneEmptySections() },
    });
    setPreviewScope('overview');
    setConfirmResetTheme(false);
    onResetNotice?.();
  };

  const applyPreset = (presetIndex: number) => {
    const preset = THEME_PRESETS[presetIndex];
    if (!preset) return;
    onChange({
      displayFont: preset.theme.displayFont,
      bodyFont: preset.theme.bodyFont,
      radiusStyle: preset.theme.radiusStyle,
      colors: { ...preset.theme.colors },
      sections: clearOverridesOnPreset ? cloneEmptySections() : { ...theme.sections },
    });
  };

  const toggleSection = (key: ThemeSectionKey) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const anySectionExpanded = THEME_SECTION_KEYS.some((key) => expandedSections[key]);
  const toggleAllSections = () => {
    const nextValue = !anySectionExpanded;
    const nextState = {} as Record<ThemeSectionKey, boolean>;
    for (const key of THEME_SECTION_KEYS) {
      nextState[key] = nextValue;
    }
    setExpandedSections(nextState);
  };

  const inspectSectionInPreview = (key: ThemeSectionKey) => {
    setPreviewScope(key);
    previewCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const displayFontValid = SAFE_FONT_NAME_RE.test(theme.displayFont.trim());
  const bodyFontValid = SAFE_FONT_NAME_RE.test(theme.bodyFont.trim());
  const isCustomDisplayFont = !DISPLAY_FONT_OPTIONS.includes(
    theme.displayFont as (typeof DISPLAY_FONT_OPTIONS)[number],
  );
  const isCustomBodyFont = !BODY_FONT_OPTIONS.includes(
    theme.bodyFont as (typeof BODY_FONT_OPTIONS)[number],
  );

  const shortPreviewName = previewName.trim() || 'Client Name';
  const inspectedMeta =
    previewScope === 'overview' ? null : THEME_SECTION_META[previewScope];
  const inspectedIsDark = Boolean(inspectedMeta?.isDarkDefault);

  return (
    <div className="space-y-7">
      <style>{previewCss}</style>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-[#1A1F25]">
            Theme &amp; Style
          </h1>
          <p className="mt-1 text-sm text-[#47524C]">
            Pick a 1-click theme preset, customize Google Fonts and global hex colors, or set
            per-section hex overrides for each part of the portfolio.
          </p>
        </div>

        {confirmResetTheme ? (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#9E2A2B] bg-[#FFF5F5] px-4 py-2">
            <span className="text-xs font-semibold text-[#9E2A2B]">
              Reset colors, fonts, and overrides to default?
            </span>
            <button
              type="button"
              onClick={resetAllToDefault}
              className="rounded-full bg-[#9E2A2B] hover:bg-[#7E2021] text-white text-xs font-bold px-4 min-h-[40px] transition-colors"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetTheme(false)}
              className="rounded-full border border-[#CFD2BF] bg-white hover:bg-[#F5F5EB] text-[#1A1F25] text-xs font-bold px-3.5 min-h-[40px] transition-colors"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmResetTheme(true)}
            className="inline-flex items-center justify-center rounded-full border border-[#CFD2BF] bg-white hover:bg-[#F5F5EB] text-[#1A1F25] text-xs font-bold px-4 min-h-[44px] transition-colors shrink-0"
          >
            Reset to Default Theme
          </button>
        )}
      </div>

      {/* Mini Live Preview */}
      <section
        ref={previewCardRef}
        aria-label="Live theme preview"
        className="rounded-2xl bg-[#F5F5EB] border border-[#CFD2BF] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[#476208]">
              Live Style Preview
            </p>
            <p className="text-xs text-[#47524C] mt-0.5">
              Fonts: <strong className="text-[#1A1F25]">{theme.displayFont || 'Default'}</strong> /{' '}
              <strong className="text-[#1A1F25]">{theme.bodyFont || 'Default'}</strong> · Radius:{' '}
              <strong className="text-[#1A1F25] capitalize">{theme.radiusStyle}</strong>
              {totalSectionOverrides > 0 && (
                <span>
                  {' '}
                  · <strong className="text-[#476208]">{totalSectionOverrides} custom overrides</strong>
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="preview-scope-select" className="text-xs font-semibold text-[#47524C]">
              Inspect:
            </label>
            <select
              id="preview-scope-select"
              value={previewScope}
              onChange={(e) => setPreviewScope(e.target.value as PreviewScope)}
              className="rounded-xl border border-[#CFD2BF] bg-white px-3 min-h-[40px] text-xs font-semibold text-[#1A1F25]"
            >
              <option value="overview">Full Theme Overview</option>
              {THEME_SECTION_KEYS.map((key) => {
                const count = countOverrides(theme.sections[key]);
                return (
                  <option key={key} value={key}>
                    {THEME_SECTION_META[key].label}
                    {count > 0 ? ` (${count} custom)` : ''}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Scoped Preview Stage */}
        <div className="theme-live-preview rounded-2xl border border-black/10 overflow-hidden shadow-[0_12px_32px_rgba(17,28,22,0.08)]">
          {previewScope === 'overview' ? (
            <div>
              {/* Mini Navbar + Hero preview */}
              <div
                data-theme-section="hero"
                className="bg-[var(--sec-bg,var(--t-canvas))] p-4 sm:p-6 space-y-5"
              >
                <div
                  data-theme-section="navbar"
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="inline-flex items-center gap-1 t-pill bg-[var(--sec-bg,var(--t-card))] border border-[var(--t-border)] px-2 py-1">
                    <span className="t-pill bg-[var(--t-accent-soft)] text-[var(--t-on-accent-soft)] px-2.5 py-1 text-[11px] font-semibold">
                      HOME
                    </span>
                    <span className="px-2.5 py-1 text-[11px] font-semibold text-[var(--t-ink)]">
                      PERSONAL
                    </span>
                    <span className="px-2.5 py-1 text-[11px] font-semibold text-[var(--t-ink)]">
                      EXPERIENCE
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 t-pill bg-[var(--t-accent)] text-[var(--t-on-accent)] font-display font-bold text-[11px] px-3.5 py-1.5">
                    <span>HIRE ME</span>
                    <ArrowRightIcon className="w-3 h-3" />
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-7 space-y-2.5">
                    <p className="font-display font-bold text-[11px] uppercase tracking-[0.14em] text-[var(--t-accent-text)]">
                      HELLO, I AM
                    </p>
                    <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[var(--t-ink)] leading-tight">
                      {shortPreviewName}
                    </h2>
                    <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--t-muted)] max-w-md">
                      Preview of your display font, body font, card corner radius, and color balance
                      across light and dark sections.
                    </p>
                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 t-pill bg-[var(--t-accent)] text-[var(--t-on-accent)] font-display font-bold text-xs px-4 py-2">
                        <span>Explore Experience</span>
                        <ArrowRightIcon className="w-3.5 h-3.5" />
                      </span>
                      <span className="inline-flex items-center t-pill bg-[var(--t-card)] border border-[var(--t-border)] text-[var(--t-ink)] font-display font-semibold text-xs px-4 py-2">
                        View CV
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-5 grid grid-cols-1 gap-2.5">
                    <div
                      data-theme-section="personal"
                      className="t-card bg-[var(--t-card)] border border-[var(--t-border)] p-3.5"
                    >
                      <span className="inline-block t-pill bg-[var(--t-accent-soft)] text-[var(--t-on-accent-soft)] font-display font-bold text-[10px] uppercase tracking-wider px-2.5 py-0.5">
                        01 / Light Card
                      </span>
                      <p className="mt-2 font-display font-bold text-sm text-[var(--t-ink)]">
                        Core Capabilities &amp; Skills
                      </p>
                      <p className="mt-1 text-xs text-[var(--t-muted)]">
                        Clean surface contrast for biography, education, and role history.
                      </p>
                    </div>

                    <div
                      data-theme-section="contact"
                      className="on-dark t-card bg-[var(--sec-bg,var(--t-dark))] p-3.5"
                    >
                      <span className="font-display font-bold text-[10px] uppercase tracking-[0.14em] text-[var(--t-accent)]">
                        05 / Dark Panel
                      </span>
                      <p className="mt-1 font-display font-bold text-sm text-[var(--t-on-dark)]">
                        Work Style &amp; Contact Band
                      </p>
                      <p className="mt-1 text-xs text-[var(--t-on-dark-muted)]">
                        High-contrast dark anchor with automatic readable foreground tones.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mini Footer bar */}
              <div
                data-theme-section="footer"
                className="on-dark bg-[var(--sec-bg,var(--t-dark-deep))] border-t border-[var(--t-dark-border)] px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px]"
              >
                <span className="font-display font-bold text-[var(--t-on-dark)]">
                  {shortPreviewName}
                </span>
                <span className="text-[var(--t-on-dark-muted)]">
                  Footer bar · Hover links use accent color
                </span>
              </div>
            </div>
          ) : (
            /* Single Section Override Inspector */
            <div
              data-theme-section={previewScope}
              className={`${inspectedIsDark ? 'on-dark' : ''} ${
                previewScope === 'navbar'
                  ? 'bg-[var(--t-canvas)]'
                  : inspectedIsDark
                    ? previewScope === 'footer'
                      ? 'bg-[var(--sec-bg,var(--t-dark-deep))]'
                      : 'bg-[var(--sec-bg,var(--t-dark))]'
                    : previewScope === 'education' || previewScope === 'gallery'
                      ? 'bg-[var(--sec-bg,var(--t-surface-alt))]'
                      : 'bg-[var(--sec-bg,var(--t-canvas))]'
              } p-5 sm:p-6 space-y-4`}
            >
              {previewScope === 'navbar' ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex flex-wrap items-center gap-1 t-pill bg-[var(--sec-bg,var(--t-card))] border border-[var(--t-border)] px-2.5 py-1.5 shadow-sm">
                    <span className="t-pill bg-[var(--t-accent-soft)] text-[var(--t-on-accent-soft)] px-3 py-1 text-xs font-semibold">
                      HOME
                    </span>
                    <span className="px-3 py-1 text-xs font-semibold text-[var(--t-ink)]">
                      PERSONAL
                    </span>
                    <span className="px-3 py-1 text-xs font-semibold text-[var(--t-ink)]">
                      EDUCATION
                    </span>
                    <span className="px-3 py-1 text-xs font-semibold text-[var(--t-ink)]">
                      CONTACT
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 t-pill bg-[var(--t-accent)] text-[var(--t-on-accent)] font-display font-bold text-xs px-4 py-2">
                    <span>HIRE ME</span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-display font-bold text-xs uppercase tracking-[0.14em] ${
                        inspectedIsDark ? 'text-[var(--t-accent)]' : 'text-[var(--t-accent-text)]'
                      }`}
                    >
                      {inspectedMeta?.label}
                    </span>
                    <span
                      className={`t-pill px-2.5 py-0.5 text-[11px] font-semibold ${
                        inspectedIsDark
                          ? 'bg-[var(--t-dark-pill)] text-[var(--t-on-dark)]'
                          : 'bg-[var(--t-accent-soft)] text-[var(--t-on-accent-soft)]'
                      }`}
                    >
                      {countOverrides(theme.sections[previewScope]) > 0
                        ? `${countOverrides(theme.sections[previewScope])} custom hex active`
                        : 'Inheriting Global Theme'}
                    </span>
                  </div>

                  <h3
                    className={`font-display font-extrabold text-xl sm:text-2xl ${
                      inspectedIsDark ? 'text-[var(--t-on-dark)]' : 'text-[var(--t-ink)]'
                    }`}
                  >
                    Sample Heading in {inspectedMeta?.label}
                  </h3>
                  <p
                    className={`text-sm leading-relaxed max-w-xl ${
                      inspectedIsDark ? 'text-[var(--t-on-dark-muted)]' : 'text-[var(--t-muted)]'
                    }`}
                  >
                    {inspectedMeta?.hint} Body text, card surfaces, and primary accent actions
                    reflect your exact hex overrides for this section.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div
                      className={`t-card p-4 border ${
                        inspectedIsDark
                          ? 'bg-[var(--t-dark-card)] border-[var(--t-dark-border)]'
                          : 'bg-[var(--t-card)] border-[var(--t-border)]'
                      }`}
                    >
                      <p
                        className={`font-display font-bold text-sm ${
                          inspectedIsDark ? 'text-[var(--t-on-dark)]' : 'text-[var(--t-ink)]'
                        }`}
                      >
                        Card / Inner Surface
                      </p>
                      <p
                        className={`mt-1 text-xs ${
                          inspectedIsDark
                            ? 'text-[var(--t-on-dark-muted)]'
                            : 'text-[var(--t-muted)]'
                        }`}
                      >
                        Uses section Card / Surface hex when overridden.
                      </p>
                    </div>
                    <div className="flex items-center">
                      <span className="inline-flex items-center gap-1.5 t-pill bg-[var(--t-accent)] text-[var(--t-on-accent)] font-display font-bold text-xs px-4 py-2.5">
                        <span>Primary Section Action</span>
                        <ArrowRightIcon className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Contrast QA Strip */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#47524C] mr-1">
            Contrast QA:
          </span>
          {contrastChecks.map((item) => {
            const passed = item.ratio >= item.minPass;
            return (
              <span
                key={item.label}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                  passed
                    ? 'bg-white border-[#CFD2BF] text-[#1A1F25]'
                    : 'bg-[#FFF5F5] border-[#9E2A2B] text-[#9E2A2B]'
                }`}
              >
                <span>{item.label}:</span>
                <span className="font-mono font-bold">{item.ratio.toFixed(1)}:1</span>
                <span>{passed ? 'AA' : 'Low'}</span>
              </span>
            );
          })}
        </div>
      </section>

      {/* 1-Click Theme Presets */}
      <section className="rounded-2xl bg-[#F5F5EB] border border-[#CFD2BF] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-sm uppercase tracking-[0.12em] text-[#476208]">
              1-Click Theme Presets
            </h2>
            <p className="mt-0.5 text-xs text-[#47524C]">
              Start fast for a new client by picking a curated palette and font pairing, then
              fine-tune any hex color below.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1F25] min-h-[36px]">
            <input
              type="checkbox"
              checked={clearOverridesOnPreset}
              onChange={(e) => setClearOverridesOnPreset(e.target.checked)}
              className="w-4 h-4 accent-[#476208]"
            />
            <span>Clear section overrides on apply</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {THEME_PRESETS.map((preset, index) => {
            const isActive =
              theme.displayFont === preset.theme.displayFont &&
              theme.bodyFont === preset.theme.bodyFont &&
              theme.radiusStyle === preset.theme.radiusStyle &&
              theme.colors.canvas === preset.theme.colors.canvas &&
              theme.colors.dark === preset.theme.colors.dark &&
              theme.colors.accent === preset.theme.colors.accent;

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(index)}
                className={`text-left rounded-2xl p-4 border transition-all ${
                  isActive
                    ? 'bg-white border-[#476208] ring-2 ring-[#BFF16A] shadow-sm'
                    : 'bg-white border-[#DCDDCC] hover:border-[#476208]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    {[
                      preset.theme.colors.canvas,
                      preset.theme.colors.dark,
                      preset.theme.colors.accent,
                      preset.theme.colors.accentText,
                    ].map((swatch, idx) => (
                      <span
                        key={`${preset.id}-dot-${idx}`}
                        className="w-5 h-5 rounded-full border border-black/15"
                        style={{ backgroundColor: swatch }}
                      />
                    ))}
                  </div>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DEF4B4] px-2 py-0.5 text-[10px] font-bold text-[#1A1F25]">
                      <CheckIcon className="w-3 h-3 text-[#476208]" />
                      Active
                    </span>
                  )}
                </div>

                <p className="mt-3 font-display font-bold text-sm text-[#1A1F25]">{preset.name}</p>
                <p className="mt-0.5 text-xs text-[#47524C] leading-snug">{preset.vibe}</p>
                <p className="mt-2 text-[11px] font-medium text-[#505C55]">
                  {preset.theme.displayFont} + {preset.theme.bodyFont}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Typography & Corner Radius */}
      <section className="rounded-2xl bg-[#F5F5EB] border border-[#CFD2BF] p-5 space-y-5">
        <div>
          <h2 className="font-display font-bold text-sm uppercase tracking-[0.12em] text-[#476208]">
            Typography &amp; Corner Style
          </h2>
          <p className="mt-0.5 text-xs text-[#47524C]">
            Choose from curated Google Fonts or type any exact Google Fonts family name.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Display Font */}
          <div className="rounded-xl bg-white border border-[#DCDDCC] p-4 space-y-3">
            <div>
              <label
                htmlFor="theme-display-font-select"
                className="block text-xs font-bold text-[#1A1F25]"
              >
                Heading / Display Font
              </label>
              <p className="text-[11px] text-[#505C55] mt-0.5">
                Used for Hero name, section headings, card titles, and CTA buttons.
              </p>
            </div>

            <select
              id="theme-display-font-select"
              value={isCustomDisplayFont ? '__custom__' : theme.displayFont}
              onChange={(e) => {
                if (e.target.value !== '__custom__') {
                  onChange({ ...theme, displayFont: e.target.value });
                }
              }}
              className="w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-3.5 min-h-[44px] text-sm font-semibold text-[#1A1F25]"
            >
              {DISPLAY_FONT_OPTIONS.map((font) => (
                <option key={font} value={font}>
                  {font}
                </option>
              ))}
              {isCustomDisplayFont && (
                <option value="__custom__">Custom: {theme.displayFont || 'Unnamed'}</option>
              )}
            </select>

            <div>
              <label
                htmlFor="theme-display-font-custom"
                className="block text-[11px] font-semibold text-[#47524C]"
              >
                Or type any Google Font name
              </label>
              <input
                id="theme-display-font-custom"
                type="text"
                value={theme.displayFont}
                onChange={(e) => onChange({ ...theme, displayFont: e.target.value })}
                placeholder="e.g. Syne, DM Serif Display, Bricolage Grotesque"
                className={`mt-1 w-full rounded-xl border bg-[#FAF9F2] px-3.5 min-h-[44px] text-sm text-[#1A1F25] ${
                  displayFontValid ? 'border-[#CFD2BF]' : 'border-[#9E2A2B]'
                }`}
              />
              {!displayFontValid && (
                <p className="mt-1 text-[11px] font-semibold text-[#9E2A2B]">
                  Use letters, numbers, and spaces only (2 to 48 characters).
                </p>
              )}
            </div>

            <div className="rounded-lg bg-[#FAF9F2] border border-[#E6E7D9] px-3.5 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#505C55]">
                Sample Heading
              </p>
              <p
                className="mt-1 text-lg font-extrabold text-[#1A1F25] truncate"
                style={{
                  fontFamily: `"${theme.displayFont || DEFAULT_PORTFOLIO_THEME.displayFont}", ui-sans-serif, system-ui, sans-serif`,
                }}
              >
                {shortPreviewName} · 2026
              </p>
            </div>
          </div>

          {/* Body Font */}
          <div className="rounded-xl bg-white border border-[#DCDDCC] p-4 space-y-3">
            <div>
              <label
                htmlFor="theme-body-font-select"
                className="block text-xs font-bold text-[#1A1F25]"
              >
                Body / Paragraph Font
              </label>
              <p className="text-[11px] text-[#505C55] mt-0.5">
                Used for biography paragraphs, role descriptions, lists, and form fields.
              </p>
            </div>

            <select
              id="theme-body-font-select"
              value={isCustomBodyFont ? '__custom__' : theme.bodyFont}
              onChange={(e) => {
                if (e.target.value !== '__custom__') {
                  onChange({ ...theme, bodyFont: e.target.value });
                }
              }}
              className="w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-3.5 min-h-[44px] text-sm font-semibold text-[#1A1F25]"
            >
              {BODY_FONT_OPTIONS.map((font) => (
                <option key={font} value={font}>
                  {font}
                </option>
              ))}
              {isCustomBodyFont && (
                <option value="__custom__">Custom: {theme.bodyFont || 'Unnamed'}</option>
              )}
            </select>

            <div>
              <label
                htmlFor="theme-body-font-custom"
                className="block text-[11px] font-semibold text-[#47524C]"
              >
                Or type any Google Font name
              </label>
              <input
                id="theme-body-font-custom"
                type="text"
                value={theme.bodyFont}
                onChange={(e) => onChange({ ...theme, bodyFont: e.target.value })}
                placeholder="e.g. Figtree, Rubik, Public Sans"
                className={`mt-1 w-full rounded-xl border bg-[#FAF9F2] px-3.5 min-h-[44px] text-sm text-[#1A1F25] ${
                  bodyFontValid ? 'border-[#CFD2BF]' : 'border-[#9E2A2B]'
                }`}
              />
              {!bodyFontValid && (
                <p className="mt-1 text-[11px] font-semibold text-[#9E2A2B]">
                  Use letters, numbers, and spaces only (2 to 48 characters).
                </p>
              )}
            </div>

            <div className="rounded-lg bg-[#FAF9F2] border border-[#E6E7D9] px-3.5 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#505C55]">
                Sample Paragraph
              </p>
              <p
                className="mt-1 text-sm text-[#47524C] leading-snug"
                style={{
                  fontFamily: `"${theme.bodyFont || DEFAULT_PORTFOLIO_THEME.bodyFont}", ui-sans-serif, system-ui, sans-serif`,
                }}
              >
                Clear, readable typography across mobile and desktop screens.
              </p>
            </div>
          </div>
        </div>

        {/* Corner Radius Style */}
        <div>
          <p className="text-xs font-bold text-[#1A1F25]">Corner Radius Style</p>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {RADIUS_OPTIONS.map((option) => {
              const selected = theme.radiusStyle === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChange({ ...theme, radiusStyle: option.id })}
                  aria-pressed={selected}
                  className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left min-h-[56px] transition-colors ${
                    selected
                      ? 'bg-[#16241C] border-[#16241C] text-[#F5F5EB]'
                      : 'bg-white border-[#DCDDCC] text-[#1A1F25] hover:border-[#476208]'
                  }`}
                >
                  <span
                    className={`w-7 h-7 shrink-0 border-2 ${option.boxClass} ${
                      selected
                        ? 'border-[#BFF16A] bg-[#BFF16A]/20'
                        : 'border-[#476208] bg-[#F5F5EB]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block font-display font-bold text-xs">{option.label}</span>
                    <span
                      className={`block text-[11px] leading-tight mt-0.5 ${
                        selected ? 'text-[#C8D4CC]' : 'text-[#505C55]'
                      }`}
                    >
                      {option.caption}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Global Colors (8 Hex Slots) */}
      <section className="rounded-2xl bg-[#F5F5EB] border border-[#CFD2BF] p-5 space-y-4">
        <div>
          <h2 className="font-display font-bold text-sm uppercase tracking-[0.12em] text-[#476208]">
            Global Palette (Hex Codes)
          </h2>
          <p className="mt-0.5 text-xs text-[#47524C]">
            Controls the whole portfolio automatically. Borders, hover shades, soft pills, and text
            contrast on dark/accent backgrounds adapt from these 8 colors.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {GLOBAL_COLOR_FIELDS.map((field) => (
            <HexColorField
              key={field.key}
              id={`global-color-${field.key}`}
              label={field.label}
              hint={field.hint}
              value={theme.colors[field.key]}
              fallbackColor={DEFAULT_PORTFOLIO_THEME.colors[field.key]}
              onChange={(nextHex) => updateGlobalColor(field.key, nextHex)}
            />
          ))}
        </div>
      </section>

      {/* Per-Section Hex Overrides */}
      <section className="rounded-2xl bg-[#F5F5EB] border border-[#CFD2BF] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-sm uppercase tracking-[0.12em] text-[#476208]">
              Per-Section Hex Overrides (Optional)
            </h2>
            <p className="mt-0.5 text-xs text-[#47524C]">
              Leave any box empty to inherit the Global Palette. Fill in a hex code only when a
              specific section needs its own custom color.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleAllSections}
              className="rounded-full border border-[#CFD2BF] bg-white hover:bg-[#ECECE0] text-[#1A1F25] text-xs font-semibold px-3.5 min-h-[40px]"
            >
              {anySectionExpanded ? 'Collapse All' : 'Expand All'}
            </button>
            {totalSectionOverrides > 0 && (
              <button
                type="button"
                onClick={resetAllOverrides}
                className="rounded-full border border-[#9E2A2B] bg-white hover:bg-[#FFF5F5] text-[#9E2A2B] text-xs font-bold px-3.5 min-h-[40px]"
              >
                Clear All ({totalSectionOverrides})
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2.5">
          {THEME_SECTION_KEYS.map((sectionKey) => {
            const meta = THEME_SECTION_META[sectionKey];
            const sectionOverrides = theme.sections[sectionKey] ?? {};
            const activeCount = countOverrides(sectionOverrides);
            const isOpen = expandedSections[sectionKey];
            const fallbacks = getSectionFallbackColors(theme, sectionKey);
            const activeSwatches = Object.values(sectionOverrides).filter((val): val is string =>
              Boolean(val && val.trim()),
            );

            return (
              <div
                key={sectionKey}
                className="rounded-2xl bg-white border border-[#DCDDCC] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleSection(sectionKey)}
                  aria-expanded={isOpen}
                  className="w-full px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[#FAF9F2] transition-colors min-h-[56px]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold text-sm text-[#1A1F25]">
                        {meta.label}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          activeCount > 0
                            ? 'bg-[#DEF4B4] text-[#1A1F25]'
                            : 'bg-[#F5F5EB] text-[#505C55]'
                        }`}
                      >
                        {activeCount > 0 ? `${activeCount} custom` : 'Inherits global'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#505C55]">{meta.hint}</p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {activeSwatches.length > 0 && (
                      <div className="flex items-center gap-1" aria-hidden="true">
                        {activeSwatches.map((hex, idx) => (
                          <span
                            key={`${sectionKey}-ov-${idx}`}
                            className="w-4 h-4 rounded-full border border-black/20"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    )}
                    <span className="text-xs font-bold text-[#476208]">
                      {isOpen ? 'Hide' : 'Customize'}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-[#E6E7D9] bg-[#FAF9F2] p-4 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => inspectSectionInPreview(sectionKey)}
                        className="rounded-full border border-[#CFD2BF] bg-white hover:bg-[#F5F5EB] text-[#1A1F25] text-xs font-semibold px-3.5 min-h-[38px]"
                      >
                        Preview {meta.label} above
                      </button>

                      {activeCount > 0 && (
                        <button
                          type="button"
                          onClick={() => resetSection(sectionKey)}
                          className="rounded-full border border-[#9E2A2B] bg-white hover:bg-[#FFF5F5] text-[#9E2A2B] text-xs font-semibold px-3.5 min-h-[38px]"
                        >
                          Reset Section to Global
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {SECTION_OVERRIDE_FIELDS.map((field) => {
                        const label =
                          sectionKey === 'navbar' && field.navbarLabel
                            ? field.navbarLabel
                            : field.label;

                        return (
                          <HexColorField
                            key={`${sectionKey}-${field.key}`}
                            id={`section-${sectionKey}-${field.key}`}
                            label={label}
                            hint={field.hint}
                            value={sectionOverrides[field.key] ?? ''}
                            fallbackColor={fallbacks[field.key]}
                            optional
                            onChange={(nextHex) =>
                              updateSectionOverride(sectionKey, field.key, nextHex)
                            }
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
