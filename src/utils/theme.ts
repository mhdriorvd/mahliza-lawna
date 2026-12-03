import type {
  PortfolioTheme,
  SectionColorOverrides,
  ThemeRadiusStyle,
  ThemeSectionKey,
} from '../types/cms';

export const HEX_COLOR_RE = /^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
export const SAFE_FONT_NAME_RE = /^[A-Za-z0-9 ]{2,48}$/;

export const THEME_SECTION_KEYS: readonly ThemeSectionKey[] = [
  'navbar',
  'hero',
  'personal',
  'education',
  'experience',
  'gallery',
  'contact',
  'footer',
] as const;

export const THEME_SECTION_META: Record<
  ThemeSectionKey,
  { label: string; hint: string; isDarkDefault?: boolean }
> = {
  navbar: {
    label: 'Navbar',
    hint: 'Floating menu pill, active menu highlight, and HIRE ME button.',
  },
  hero: {
    label: 'Hero Section',
    hint: 'Opening banner background, display name, intro text, floating cards, and CTA.',
  },
  personal: {
    label: '01 / Personal & Skills',
    hint: 'About profile, capabilities cards, languages, and work style card.',
  },
  education: {
    label: '02 / Education',
    hint: 'Education band background, university cards, and academic milestones.',
  },
  experience: {
    label: '03 / Experience',
    hint: 'Career progression strip, category filters, and role cards.',
  },
  gallery: {
    label: '04 / Gallery',
    hint: 'Staggered 5:6 marquee background, card captions, edge fade, and controls.',
  },
  contact: {
    label: '05 / Contact',
    hint: 'Dark contact band, direct channel cards, inquiry form card, and primary button.',
    isDarkDefault: true,
  },
  footer: {
    label: 'Footer',
    hint: 'Bottom bar background, footer name, copyright subtext, and link hover.',
    isDarkDefault: true,
  },
};

export const DISPLAY_FONT_OPTIONS = [
  'Plus Jakarta Sans',
  'Playfair Display',
  'Cormorant Garamond',
  'Fraunces',
  'Space Grotesk',
  'Outfit',
  'Sora',
  'Poppins',
  'Montserrat',
  'Lora',
  'Merriweather',
  'Inter',
] as const;

export const BODY_FONT_OPTIONS = [
  'DM Sans',
  'Inter',
  'Plus Jakarta Sans',
  'Manrope',
  'Work Sans',
  'Nunito Sans',
  'Lato',
  'Source Sans 3',
  'Poppins',
] as const;

export interface ThemePreset {
  id: string;
  name: string;
  vibe: string;
  theme: Omit<PortfolioTheme, 'sections'>;
}

export const DEFAULT_THEME_SECTIONS: Record<ThemeSectionKey, SectionColorOverrides> = {
  navbar: {},
  hero: {},
  personal: {},
  education: {},
  experience: {},
  gallery: {},
  contact: {},
  footer: {},
};

export const DEFAULT_PORTFOLIO_THEME: PortfolioTheme = {
  displayFont: 'Plus Jakarta Sans',
  bodyFont: 'DM Sans',
  radiusStyle: 'rounded',
  colors: {
    canvas: '#F5F5EB',
    surfaceAlt: '#ECECE0',
    card: '#FFFFFF',
    dark: '#16241C',
    accent: '#BFF16A',
    accentText: '#476208',
    ink: '#1A1F25',
    muted: '#47524C',
  },
  sections: {
    navbar: {},
    hero: {},
    personal: {},
    education: {},
    experience: {},
    gallery: {},
    contact: {},
    footer: {},
  },
};

export const THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: 'organic-forest',
    name: 'Organic Forest',
    vibe: 'Ivory, deep forest & fresh lime (Original)',
    theme: {
      displayFont: 'Plus Jakarta Sans',
      bodyFont: 'DM Sans',
      radiusStyle: 'rounded',
      colors: { ...DEFAULT_PORTFOLIO_THEME.colors },
    },
  },
  {
    id: 'executive-navy',
    name: 'Executive Navy',
    vibe: 'Corporate alabaster, midnight navy & warm gold',
    theme: {
      displayFont: 'Playfair Display',
      bodyFont: 'Plus Jakarta Sans',
      radiusStyle: 'balanced',
      colors: {
        canvas: '#F7F8FA',
        surfaceAlt: '#ECEFF4',
        card: '#FFFFFF',
        dark: '#101E36',
        accent: '#E7B94E',
        accentText: '#1E3A6D',
        ink: '#111827',
        muted: '#4B5563',
      },
    },
  },
  {
    id: 'editorial-terracotta',
    name: 'Editorial Terracotta',
    vibe: 'Warm cream, espresso brown & clay terracotta',
    theme: {
      displayFont: 'Cormorant Garamond',
      bodyFont: 'DM Sans',
      radiusStyle: 'rounded',
      colors: {
        canvas: '#FAF6F0',
        surfaceAlt: '#F0E8DC',
        card: '#FFFFFF',
        dark: '#2A1E19',
        accent: '#D97757',
        accentText: '#9A4326',
        ink: '#221815',
        muted: '#5C4D46',
      },
    },
  },
  {
    id: 'minimal-monochrome',
    name: 'Minimal Monochrome',
    vibe: 'Crisp studio white, architectural charcoal & sharp edges',
    theme: {
      displayFont: 'Space Grotesk',
      bodyFont: 'Inter',
      radiusStyle: 'sharp',
      colors: {
        canvas: '#FAFAFA',
        surfaceAlt: '#F0F0F0',
        card: '#FFFFFF',
        dark: '#141414',
        accent: '#262626',
        accentText: '#171717',
        ink: '#111111',
        muted: '#525252',
      },
    },
  },
  {
    id: 'deep-plum',
    name: 'Deep Plum Editorial',
    vibe: 'Soft pearl, royal plum & rose tint',
    theme: {
      displayFont: 'Fraunces',
      bodyFont: 'Plus Jakarta Sans',
      radiusStyle: 'rounded',
      colors: {
        canvas: '#FAF7F9',
        surfaceAlt: '#F2EAF0',
        card: '#FFFFFF',
        dark: '#2C1628',
        accent: '#E5A9C8',
        accentText: '#7A2E63',
        ink: '#221620',
        muted: '#5A4656',
      },
    },
  },
  {
    id: 'ocean-slate',
    name: 'Ocean Slate',
    vibe: 'Cool mist, deep teal & bright mint',
    theme: {
      displayFont: 'Outfit',
      bodyFont: 'Manrope',
      radiusStyle: 'balanced',
      colors: {
        canvas: '#F4F8F8',
        surfaceAlt: '#E6EFEF',
        card: '#FFFFFF',
        dark: '#102A30',
        accent: '#6CE5C7',
        accentText: '#0F6B60',
        ink: '#102124',
        muted: '#465C60',
      },
    },
  },
] as const;

export function normalizeHexColor(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  const candidate = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  if (!HEX_COLOR_RE.test(candidate)) return fallback;
  if (candidate.length === 4) {
    const r = candidate[1];
    const g = candidate[2];
    const b = candidate[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return candidate.toUpperCase();
}

export function sanitizeFontName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  return SAFE_FONT_NAME_RE.test(cleaned) ? cleaned : fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHexColor(hex, '#000000');
  const num = parseInt(norm.slice(1), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toByte = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`.toUpperCase();
}

/**
 * Linearly blends two hex colors (`weight` = 0 keeps `hexA`, 1 becomes `hexB`).
 */
export function mixHex(hexA: string, hexB: string, weight: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weight));
  return rgbToHex(r1 + (r2 - r1) * w, g1 + (g2 - g1) * w, b1 + (b2 - b1) * w);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function pickContrastColor(bgHex: string, darkOption = '#1A1F25', lightOption = '#F5F5EB'): string {
  return contrastRatio(bgHex, darkOption) >= contrastRatio(bgHex, lightOption)
    ? darkOption
    : lightOption;
}

export function buildGoogleFontsUrl(displayFont: string, bodyFont: string): string {
  const safeDisplay = sanitizeFontName(displayFont, DEFAULT_PORTFOLIO_THEME.displayFont);
  const safeBody = sanitizeFontName(bodyFont, DEFAULT_PORTFOLIO_THEME.bodyFont);
  const families = Array.from(new Set([safeDisplay, safeBody]));
  const query = families
    .map((family) => `family=${encodeURIComponent(family).replace(/%20/g, '+')}:wght@400;500;600;700;800`)
    .join('&');
  return `https://fonts.googleapis.com/css2?${query}&display=swap`;
}

function radiusValues(style: ThemeRadiusStyle) {
  if (style === 'sharp') {
    return {
      card: '0.5rem',
      panel: '0.625rem',
      section: '0px',
      pill: '0.5rem',
    };
  }
  if (style === 'balanced') {
    return {
      card: '1rem',
      panel: '1.25rem',
      section: '1.75rem',
      pill: '0.875rem',
    };
  }
  return {
    card: '1.5rem',
    panel: '1.75rem',
    section: '2.75rem',
    pill: '9999px',
  };
}

function formatCssVars(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([key, val]) => `  ${key}: ${val};`)
    .join('\n');
}

/**
 * Generates CSS custom properties for the global portfolio theme and every per-section hex override.
 * Scoped to `.portfolio-themed` so the `/admin` CMS editor always stays clean and readable.
 */
export function buildThemeCss(theme: PortfolioTheme, scopeSelector = '.portfolio-themed'): string {
  const c = theme.colors;
  const displayFont = sanitizeFontName(theme.displayFont, DEFAULT_PORTFOLIO_THEME.displayFont);
  const bodyFont = sanitizeFontName(theme.bodyFont, DEFAULT_PORTFOLIO_THEME.bodyFont);
  const radii = radiusValues(theme.radiusStyle);

  const canvasSoft = mixHex(c.card, c.canvas, 0.35);
  const border = mixHex(c.surfaceAlt, c.ink, 0.1);
  const borderStrong = mixHex(c.surfaceAlt, c.ink, 0.14);
  const darkDeep = mixHex(c.dark, '#000000', 0.22);
  const darkHover = mixHex(c.dark, '#FFFFFF', 0.08);
  const darkCard = mixHex(c.dark, '#FFFFFF', 0.06);
  const darkCardHover = mixHex(c.dark, '#FFFFFF', 0.11);
  const darkPill = mixHex(c.dark, '#FFFFFF', 0.12);
  const darkBorder = mixHex(c.dark, '#FFFFFF', 0.15);
  const accentHover = mixHex(c.accent, '#000000', 0.1);
  const accentSoft = mixHex(c.accent, '#FFFFFF', 0.48);
  const accentDot = mixHex(c.accentText, c.accent, 0.32);
  const onDark = pickContrastColor(c.dark, c.ink, '#F5F5EB');
  const onDarkMuted = mixHex(onDark, c.dark, 0.22);
  const onAccent = pickContrastColor(c.accent, c.ink, '#FFFFFF');
  const onAccentSoft = pickContrastColor(accentSoft, c.ink, '#FFFFFF');

  const globalVars: Record<string, string> = {
    '--font-display': `"${displayFont}", ui-sans-serif, system-ui, sans-serif`,
    '--font-sans': `"${bodyFont}", ui-sans-serif, system-ui, sans-serif`,
    '--t-canvas': c.canvas,
    '--t-canvas-soft': canvasSoft,
    '--t-surface-alt': c.surfaceAlt,
    '--t-card': c.card,
    '--t-border': border,
    '--t-border-strong': borderStrong,
    '--t-dark': c.dark,
    '--t-dark-deep': darkDeep,
    '--t-dark-hover': darkHover,
    '--t-dark-card': darkCard,
    '--t-dark-card-hover': darkCardHover,
    '--t-dark-pill': darkPill,
    '--t-dark-border': darkBorder,
    '--t-accent': c.accent,
    '--t-accent-hover': accentHover,
    '--t-accent-soft': accentSoft,
    '--t-accent-text': c.accentText,
    '--t-accent-dot': accentDot,
    '--t-ink': c.ink,
    '--t-muted': c.muted,
    '--t-on-dark': onDark,
    '--t-on-dark-muted': onDarkMuted,
    '--t-on-accent': onAccent,
    '--t-on-accent-soft': onAccentSoft,
    '--t-radius-card': radii.card,
    '--t-radius-panel': radii.panel,
    '--t-radius-section': radii.section,
    '--t-radius-pill': radii.pill,
  };

  const blocks: string[] = [`${scopeSelector} {\n${formatCssVars(globalVars)}\n}`];

  for (const key of THEME_SECTION_KEYS) {
    const ov = theme.sections[key];
    if (!ov) continue;

    const secVars: Record<string, string> = {};
    const bg = normalizeHexColor(ov.bg);
    const heading = normalizeHexColor(ov.heading);
    const body = normalizeHexColor(ov.body);
    const surface = normalizeHexColor(ov.surface);
    const accent = normalizeHexColor(ov.accent);
    const isDarkSection = Boolean(THEME_SECTION_META[key].isDarkDefault);

    if (bg) {
      secVars['--sec-bg'] = bg;
      if (isDarkSection) {
        const secOnDark = pickContrastColor(bg, c.ink, '#F5F5EB');
        secVars['--t-dark'] = bg;
        secVars['--t-dark-deep'] = bg;
        secVars['--t-dark-card'] = mixHex(bg, secOnDark, 0.06);
        secVars['--t-dark-card-hover'] = mixHex(bg, secOnDark, 0.11);
        secVars['--t-dark-pill'] = mixHex(bg, secOnDark, 0.12);
        secVars['--t-dark-border'] = mixHex(bg, secOnDark, 0.15);
        if (!heading) secVars['--t-on-dark'] = secOnDark;
        if (!body) secVars['--t-on-dark-muted'] = mixHex(secOnDark, bg, 0.22);
      }
    }

    if (heading) {
      secVars['--sec-heading'] = heading;
      if (isDarkSection) {
        secVars['--t-on-dark'] = heading;
      } else {
        secVars['--t-ink'] = heading;
      }
    }

    if (body) {
      secVars['--sec-body'] = body;
      if (isDarkSection) {
        secVars['--t-on-dark-muted'] = body;
      } else {
        secVars['--t-muted'] = body;
      }
    }

    if (surface) {
      secVars['--sec-surface'] = surface;
      if (isDarkSection) {
        secVars['--t-dark-card'] = surface;
        secVars['--t-dark-card-hover'] = mixHex(surface, '#FFFFFF', 0.06);
        secVars['--t-dark-pill'] = mixHex(surface, '#FFFFFF', 0.09);
      } else {
        secVars['--t-card'] = surface;
        secVars['--t-canvas-soft'] = mixHex(surface, bg || c.canvas, 0.25);
        secVars['--t-border'] = mixHex(surface, heading || c.ink, 0.13);
      }
    }

    if (accent) {
      const secAccentSoft = mixHex(accent, '#FFFFFF', 0.48);
      secVars['--sec-accent'] = accent;
      secVars['--t-accent'] = accent;
      secVars['--t-accent-hover'] = mixHex(accent, '#000000', 0.1);
      secVars['--t-accent-soft'] = secAccentSoft;
      secVars['--t-accent-text'] = accent;
      secVars['--t-accent-dot'] = accent;
      secVars['--t-on-accent'] = pickContrastColor(accent, c.ink, '#FFFFFF');
      secVars['--t-on-accent-soft'] = pickContrastColor(secAccentSoft, c.ink, '#FFFFFF');
    }

    if (Object.keys(secVars).length > 0) {
      blocks.push(`${scopeSelector} [data-theme-section="${key}"] {\n${formatCssVars(secVars)}\n}`);
      if (key === 'gallery' && bg) {
        // Keep Contact's outer rounded-corner transition strip matching Gallery's custom background.
        blocks.push(`${scopeSelector} [data-theme-section="contact-bridge"] {\n  --sec-bridge-bg: ${bg};\n}`);
      }
    }
  }

  return blocks.join('\n\n');
}
