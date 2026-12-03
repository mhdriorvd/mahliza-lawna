import { DEFAULT_PORTFOLIO_CONTENT } from '../data/defaultContent';
import type {
  EducationItem,
  ExperienceItem,
  GalleryItem,
  HeroHighlightCard,
  LanguageItem,
  LogoBgMode,
  LogoDisplayStyle,
  LogoFitMode,
  LogoPadding,
  LogoShape,
  LogoSizePreset,
  PortfolioContent,
  PortfolioIconId,
  PortfolioTheme,
  SectionColorOverrides,
  SoftwareItem,
  SoftwareLogoPresetId,
  ThemeRadiusStyle,
  ThemeSectionKey,
  WorkStyleItem,
} from '../types/cms';
import {
  DEFAULT_PORTFOLIO_THEME,
  normalizeHexColor,
  sanitizeFontName,
  THEME_SECTION_KEYS,
} from './theme';
import {
  sanitizeEmail,
  sanitizeHttpUrl,
  sanitizeImageSrc,
  sanitizeWhatsappDigits,
} from './url';

const VALID_ICON_MAP: Record<PortfolioIconId, true> = {
  graduation: true,
  compass: true,
  briefcase: true,
  globe: true,
  plane: true,
  mapPin: true,
  award: true,
  users: true,
  megaphone: true,
  microphone: true,
  calendar: true,
  clipboard: true,
  chartBar: true,
  trendingUp: true,
  wallet: true,
  building: true,
  handshake: true,
  target: true,
  hotel: true,
  utensils: true,
  coffee: true,
  truck: true,
  camera: true,
  video: true,
  palette: true,
  penTool: true,
  sparkles: true,
  music: true,
  bookOpen: true,
  share: true,
  code: true,
  laptop: true,
  smartphone: true,
  database: true,
  cpu: true,
  shield: true,
  wrench: true,
  layers: true,
  rocket: true,
  lightbulb: true,
  heart: true,
  stethoscope: true,
  scale: true,
  home: true,
  leaf: true,
  star: true,
  checkBadge: true,
  message: true,
};

const VALID_ICON_IDS = new Set<PortfolioIconId>(Object.keys(VALID_ICON_MAP) as PortfolioIconId[]);

const VALID_SOFTWARE_PRESET_IDS = new Set<SoftwareLogoPresetId>([
  'ms-office',
  'ms-word',
  'ms-excel',
  'ms-powerpoint',
  'google-workspace',
  'google-docs',
  'google-sheets',
  'canva',
  'capcut',
  'figma',
  'notion',
  'photoshop',
  'illustrator',
  'premiere',
  'trello',
  'slack',
  'zoom',
  'vscode',
  'sap',
  'generic',
]);

const VALID_TARGET_SECTIONS = new Set<HeroHighlightCard['targetSection']>([
  '#education',
  '#experience',
  '#personal',
  '#gallery',
  '#contact',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

function asStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  return value.filter((entry): entry is string => typeof entry === 'string');
}

function normalizeHeroCards(value: unknown): HeroHighlightCard[] {
  if (!Array.isArray(value)) return DEFAULT_PORTFOLIO_CONTENT.hero.cards.map((c) => ({ ...c }));
  const cards = value
    .filter(isRecord)
    .slice(0, 4)
    .map((card, index): HeroHighlightCard => {
      const fallback = DEFAULT_PORTFOLIO_CONTENT.hero.cards[index] ?? DEFAULT_PORTFOLIO_CONTENT.hero.cards[0];
      const iconCandidate = asString(card.icon, fallback.icon) as PortfolioIconId;
      const targetCandidate = asString(card.targetSection, fallback.targetSection) as HeroHighlightCard['targetSection'];
      const iconBg = normalizeHexColor(card.iconBg);
      const iconColor = normalizeHexColor(card.iconColor);
      return {
        id: asString(card.id, `card-${index + 1}`),
        icon: VALID_ICON_IDS.has(iconCandidate) ? iconCandidate : fallback.icon,
        ...(iconBg ? { iconBg } : {}),
        ...(iconColor ? { iconColor } : {}),
        title: asString(card.title, fallback.title),
        description: asString(card.description, fallback.description),
        targetSection: VALID_TARGET_SECTIONS.has(targetCandidate) ? targetCandidate : fallback.targetSection,
      };
    });
  return cards.length > 0 ? cards : DEFAULT_PORTFOLIO_CONTENT.hero.cards.map((c) => ({ ...c }));
}

function normalizeLanguages(value: unknown): LanguageItem[] {
  if (!Array.isArray(value)) return DEFAULT_PORTFOLIO_CONTENT.personal.languages.map((l) => ({ ...l }));
  return value
    .filter(isRecord)
    .map((lang, index): LanguageItem => {
      const fallback = DEFAULT_PORTFOLIO_CONTENT.personal.languages[index];
      return {
        id: asString(lang.id, `lang-${index + 1}`),
        name: asString(lang.name, ''),
        level: asString(lang.level, fallback?.level ?? ''),
        context: asString(lang.context, ''),
      };
    });
}

function normalizeWorkStyleItems(value: unknown, legacyLines: unknown): WorkStyleItem[] {
  if (Array.isArray(value)) {
    return value
      .filter(isRecord)
      .map((entry, index): WorkStyleItem => ({
        id: asString(entry.id, `ws-${index + 1}`),
        title: asString(entry.title, ''),
        description: asString(entry.description, ''),
      }));
  }

  if (Array.isArray(legacyLines)) {
    const cleaned = legacyLines
      .filter((entry): entry is string => typeof entry === 'string')
      .map((line) => line.trim())
      .filter(Boolean);
    if (cleaned.length > 0) {
      return cleaned.map((line, index): WorkStyleItem => {
        const colonIdx = line.indexOf(':');
        if (colonIdx > 0 && colonIdx < 56) {
          return {
            id: `ws-${index + 1}`,
            title: line.slice(0, colonIdx).trim(),
            description: line.slice(colonIdx + 1).trim(),
          };
        }
        return {
          id: `ws-${index + 1}`,
          title: line,
          description: '',
        };
      });
    }
  }

  return DEFAULT_PORTFOLIO_CONTENT.personal.workStyleItems.map((item) => ({ ...item }));
}

function clampStarRating(value: unknown, fallback = 4): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(5, Math.max(0, Math.round(value)));
}

function normalizeLogoDisplayStyle(raw: unknown): LogoDisplayStyle | undefined {
  if (!isRecord(raw)) return undefined;
  const next: LogoDisplayStyle = {};
  if (raw.size === 'sm' || raw.size === 'md' || raw.size === 'lg') {
    next.size = raw.size as LogoSizePreset;
  }
  if (
    raw.shape === 'rounded' ||
    raw.shape === 'circle' ||
    raw.shape === 'square' ||
    raw.shape === 'none'
  ) {
    next.shape = raw.shape as LogoShape;
  }
  if (raw.bg === 'auto' || raw.bg === 'white' || raw.bg === 'transparent' || raw.bg === 'dark') {
    next.bg = raw.bg as LogoBgMode;
  }
  if (raw.fit === 'contain' || raw.fit === 'cover') {
    next.fit = raw.fit as LogoFitMode;
  }
  if (raw.padding === 'none' || raw.padding === 'sm' || raw.padding === 'md') {
    next.padding = raw.padding as LogoPadding;
  }
  if (typeof raw.zoom === 'number' && Number.isFinite(raw.zoom)) {
    next.zoom = Math.min(160, Math.max(70, Math.round(raw.zoom)));
  }
  return Object.keys(next).length > 0 ? next : undefined;
}

function normalizeSoftwareItems(value: unknown): SoftwareItem[] {
  if (!Array.isArray(value)) {
    return DEFAULT_PORTFOLIO_CONTENT.personal.softwareItems.map((item) => ({ ...item }));
  }

  return value.filter(isRecord).map((item, index): SoftwareItem => {
    const presetCandidate = asString(item.presetLogo, 'generic') as SoftwareLogoPresetId;
    const presetLogo: SoftwareLogoPresetId = VALID_SOFTWARE_PRESET_IDS.has(presetCandidate)
      ? presetCandidate
      : 'generic';
    const customLogo = sanitizeImageSrc(asString(item.customLogo, ''));
    const logoStyle = normalizeLogoDisplayStyle(item.logoStyle);
    return {
      id: asString(item.id, `sw-${index + 1}`),
      name: asString(item.name, ''),
      presetLogo,
      ...(customLogo ? { customLogo } : {}),
      ...(logoStyle ? { logoStyle } : {}),
      rating: clampStarRating(item.rating, 4),
    };
  });
}

function normalizeEducationItems(value: unknown): EducationItem[] {
  if (!Array.isArray(value)) return DEFAULT_PORTFOLIO_CONTENT.education.items.map((e) => ({ ...e }));
  return value
    .filter(isRecord)
    .map((item, index): EducationItem => {
      const id = asString(item.id, `edu-${index + 1}`);
      const fallback = DEFAULT_PORTFOLIO_CONTENT.education.items.find((entry) => entry.id === id);
      const logoStyle = normalizeLogoDisplayStyle(item.logoStyle);
      return {
        id,
        institution: asString(item.institution, ''),
        logo: sanitizeImageSrc(asString(item.logo, fallback?.logo ?? '')),
        ...(logoStyle ? { logoStyle } : {}),
        degree: asString(item.degree, ''),
        faculty: asString(item.faculty, ''),
        period: asString(item.period, ''),
        highlight: asString(item.highlight, ''),
        status: item.status === 'Current' ? 'Current' : 'Completed',
        summary: asString(item.summary, ''),
      };
    });
}

function normalizeExperienceItems(value: unknown, fallbackCategory: string): ExperienceItem[] {
  if (!Array.isArray(value)) {
    return DEFAULT_PORTFOLIO_CONTENT.experience.items.map((e) => ({
      ...e,
      responsibilities: [...e.responsibilities],
    }));
  }
  return value
    .filter(isRecord)
    .map((item, index): ExperienceItem => ({
      id: asString(item.id, `exp-${index + 1}`),
      role: asString(item.role, ''),
      organization: asString(item.organization, ''),
      period: asString(item.period, ''),
      location: asString(item.location, ''),
      category: asString(item.category, fallbackCategory) || fallbackCategory,
      featured: Boolean(item.featured),
      summary: asString(item.summary, ''),
      responsibilities: asStringArray(item.responsibilities, []),
    }));
}

function clampPercent(value: unknown, fallback = 50): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(100, Math.max(0, Math.round(value)));
}

function normalizeGalleryItems(value: unknown): GalleryItem[] {
  if (!Array.isArray(value)) return DEFAULT_PORTFOLIO_CONTENT.gallery.items.map((g) => ({ ...g }));
  return value
    .filter(isRecord)
    .map((item, index): GalleryItem => ({
      id: asString(item.id, `gal-${index + 1}`),
      image: sanitizeImageSrc(asString(item.image, '')),
      alt: asString(item.alt, ''),
      tag: asString(item.tag, ''),
      title: asString(item.title, ''),
      description: asString(item.description, ''),
      focusX: clampPercent(item.focusX, 50),
      focusY: clampPercent(item.focusY, 50),
    }));
}

function normalizeSectionOverrides(raw: unknown): SectionColorOverrides {
  if (!isRecord(raw)) return {};
  const next: SectionColorOverrides = {};
  const bg = normalizeHexColor(raw.bg);
  const heading = normalizeHexColor(raw.heading);
  const body = normalizeHexColor(raw.body);
  const surface = normalizeHexColor(raw.surface);
  const accent = normalizeHexColor(raw.accent);
  if (bg) next.bg = bg;
  if (heading) next.heading = heading;
  if (body) next.body = body;
  if (surface) next.surface = surface;
  if (accent) next.accent = accent;
  return next;
}

function normalizeTheme(raw: unknown): PortfolioTheme {
  const def = DEFAULT_PORTFOLIO_THEME;
  if (!isRecord(raw)) {
    return {
      ...def,
      colors: { ...def.colors },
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
  }

  const rawColors = isRecord(raw.colors) ? raw.colors : {};
  const rawSections = isRecord(raw.sections) ? raw.sections : {};
  const radiusCandidate = raw.radiusStyle;
  const radiusStyle: ThemeRadiusStyle =
    radiusCandidate === 'balanced' || radiusCandidate === 'sharp' ? radiusCandidate : 'rounded';

  const sections = {} as Record<ThemeSectionKey, SectionColorOverrides>;
  for (const key of THEME_SECTION_KEYS) {
    sections[key] = normalizeSectionOverrides(rawSections[key]);
  }

  return {
    displayFont: sanitizeFontName(raw.displayFont, def.displayFont),
    bodyFont: sanitizeFontName(raw.bodyFont, def.bodyFont),
    radiusStyle,
    colors: {
      canvas: normalizeHexColor(rawColors.canvas, def.colors.canvas),
      surfaceAlt: normalizeHexColor(rawColors.surfaceAlt, def.colors.surfaceAlt),
      card: normalizeHexColor(rawColors.card, def.colors.card),
      dark: normalizeHexColor(rawColors.dark, def.colors.dark),
      accent: normalizeHexColor(rawColors.accent, def.colors.accent),
      accentText: normalizeHexColor(rawColors.accentText, def.colors.accentText),
      ink: normalizeHexColor(rawColors.ink, def.colors.ink),
      muted: normalizeHexColor(rawColors.muted, def.colors.muted),
    },
    sections,
  };
}

export function isValidPortfolioContent(value: unknown): value is Partial<PortfolioContent> {
  if (!isRecord(value)) return false;
  return (
    isRecord(value.meta) &&
    isRecord(value.hero) &&
    isRecord(value.personal) &&
    isRecord(value.education) &&
    isRecord(value.experience) &&
    isRecord(value.contact)
  );
}

/**
 * Deeply normalizes and sanitizes loaded, imported, or saved CMS data against defaults.
 */
export function normalizePortfolioContent(raw: Partial<PortfolioContent>): PortfolioContent {
  const def = DEFAULT_PORTFOLIO_CONTENT;
  const meta: Record<string, unknown> = isRecord(raw.meta) ? raw.meta : {};
  const hero: Record<string, unknown> = isRecord(raw.hero) ? raw.hero : {};
  const personal: Record<string, unknown> = isRecord(raw.personal) ? raw.personal : {};
  const education: Record<string, unknown> = isRecord(raw.education) ? raw.education : {};
  const experience: Record<string, unknown> = isRecord(raw.experience) ? raw.experience : {};
  const gallery: Record<string, unknown> = isRecord(raw.gallery) ? raw.gallery : {};
  const contact: Record<string, unknown> = isRecord(raw.contact) ? raw.contact : {};

  const categories = asStringArray(experience.categories, def.experience.categories)
    .map((cat) => cat.trim())
    .filter(Boolean);
  const safeCategories = categories.length > 0 ? categories : [...def.experience.categories];

  const heroImageCandidate = asString(hero.heroImage, def.hero.heroImage);
  const aboutImageCandidate = asString(personal.aboutImage, def.personal.aboutImage);

  const normalizedFullName = asString(meta.fullName, def.meta.fullName);
  const normalizedCredentials = asString(meta.credentials, def.meta.credentials);
  const defaultFooterTitle = normalizedCredentials.trim()
    ? `${normalizedFullName}, ${normalizedCredentials}`
    : normalizedFullName;
  const defaultFooterSubtext = `© ${new Date().getFullYear()} ${normalizedFullName}. All rights reserved.`;

  return {
    theme: normalizeTheme(raw.theme),
    meta: {
      siteTitle: asString(meta.siteTitle, def.meta.siteTitle),
      siteDescription: asString(meta.siteDescription, def.meta.siteDescription),
      ogImage: sanitizeImageSrc(asString(meta.ogImage, def.meta.ogImage)) || def.meta.ogImage,
      siteUrl: sanitizeHttpUrl(asString(meta.siteUrl, def.meta.siteUrl)),
      footerTitle: asString(meta.footerTitle, defaultFooterTitle),
      footerSubtext: asString(meta.footerSubtext, defaultFooterSubtext),
      showFooterNav:
        typeof meta.showFooterNav === 'boolean' ? meta.showFooterNav : def.meta.showFooterNav,
      showFooterAdminLink:
        typeof meta.showFooterAdminLink === 'boolean'
          ? meta.showFooterAdminLink
          : def.meta.showFooterAdminLink,
      availabilityLabel: asString(meta.availabilityLabel, def.meta.availabilityLabel),
      fullName: normalizedFullName,
      credentials: normalizedCredentials,
      location: asString(meta.location, def.meta.location),
      cvDriveUrl: sanitizeHttpUrl(asString(meta.cvDriveUrl, def.meta.cvDriveUrl)),
      cvButtonLabel: asString(meta.cvButtonLabel, def.meta.cvButtonLabel),
      cmsPasscode: asString(meta.cmsPasscode, def.meta.cmsPasscode),
    },
    hero: {
      greeting: asString(hero.greeting, def.hero.greeting),
      firstName: asString(hero.firstName, def.hero.firstName),
      lastName: asString(hero.lastName, def.hero.lastName),
      intro: asString(hero.intro, def.hero.intro),
      primaryCtaLabel: asString(hero.primaryCtaLabel, def.hero.primaryCtaLabel),
      heroImage: sanitizeImageSrc(heroImageCandidate) || def.hero.heroImage,
      heroImageAlt: asString(hero.heroImageAlt, def.hero.heroImageAlt),
      cards: normalizeHeroCards(hero.cards),
    },
    personal: {
      sectionLabel: asString(personal.sectionLabel, def.personal.sectionLabel),
      heading: asString(personal.heading, def.personal.heading),
      lead: asString(personal.lead, def.personal.lead),
      paragraphs: asStringArray(personal.paragraphs, def.personal.paragraphs)
        .map((line) => line.trim())
        .filter(Boolean),
      aboutImage: sanitizeImageSrc(aboutImageCandidate) || def.personal.aboutImage,
      aboutImageAlt: asString(personal.aboutImageAlt, def.personal.aboutImageAlt),
      careerFocusHeading: asString(personal.careerFocusHeading, def.personal.careerFocusHeading),
      careerFocus: asStringArray(personal.careerFocus, def.personal.careerFocus)
        .map((line) => line.trim())
        .filter(Boolean),
      skillsCategoryLabel: asString(personal.skillsCategoryLabel, def.personal.skillsCategoryLabel),
      skillsHeading: asString(personal.skillsHeading, def.personal.skillsHeading),
      hardSkillsLabel: asString(personal.hardSkillsLabel, def.personal.hardSkillsLabel),
      hardSkills: (
        Array.isArray(personal.hardSkills)
          ? asStringArray(personal.hardSkills, def.personal.hardSkills)
          : Array.isArray(personal.softwareTools)
            ? asStringArray(personal.softwareTools, def.personal.hardSkills)
            : [...def.personal.hardSkills]
      )
        .map((line) => line.trim())
        .filter(Boolean),
      softwareLabel:
        typeof personal.softwareLabel === 'string'
          ? personal.softwareLabel
          : typeof personal.softSkillsLabel === 'string' &&
              personal.softSkillsLabel.trim().toLowerCase() !== 'soft skills'
            ? personal.softSkillsLabel
            : def.personal.softwareLabel,
      softwareItems: normalizeSoftwareItems(personal.softwareItems),
      languagesCategoryLabel: asString(
        personal.languagesCategoryLabel,
        def.personal.languagesCategoryLabel,
      ),
      languagesHeading: asString(personal.languagesHeading, def.personal.languagesHeading),
      languages: normalizeLanguages(personal.languages),
      teamworkCategoryLabel: asString(
        personal.teamworkCategoryLabel,
        def.personal.teamworkCategoryLabel,
      ),
      teamworkHeading: asString(personal.teamworkHeading, def.personal.teamworkHeading),
      workStyleItems: normalizeWorkStyleItems(personal.workStyleItems, personal.coreCompetencies),
    },
    education: {
      sectionLabel: asString(education.sectionLabel, def.education.sectionLabel),
      heading: asString(education.heading, def.education.heading),
      intro: asString(education.intro, def.education.intro),
      items: normalizeEducationItems(education.items),
    },
    experience: {
      sectionLabel: asString(experience.sectionLabel, def.experience.sectionLabel),
      heading: asString(experience.heading, def.experience.heading),
      intro: asString(experience.intro, def.experience.intro),
      categories: safeCategories,
      progressionEnabled:
        typeof experience.progressionEnabled === 'boolean'
          ? experience.progressionEnabled
          : def.experience.progressionEnabled,
      progressionLabel: asString(experience.progressionLabel, def.experience.progressionLabel),
      progressionFrom: asString(experience.progressionFrom, def.experience.progressionFrom),
      progressionTo: asString(experience.progressionTo, def.experience.progressionTo),
      supportingHeading: asString(experience.supportingHeading, def.experience.supportingHeading),
      items: normalizeExperienceItems(experience.items, safeCategories[0]),
    },
    gallery: {
      sectionLabel: asString(gallery.sectionLabel, def.gallery.sectionLabel),
      heading: asString(gallery.heading, def.gallery.heading),
      intro: asString(gallery.intro, def.gallery.intro),
      ctaLabel: asString(gallery.ctaLabel, def.gallery.ctaLabel),
      items: normalizeGalleryItems(gallery.items),
    },
    contact: {
      sectionLabel: asString(contact.sectionLabel, def.contact.sectionLabel),
      heading: asString(contact.heading, def.contact.heading),
      intro: asString(contact.intro, def.contact.intro),
      email: sanitizeEmail(asString(contact.email, def.contact.email)) || def.contact.email,
      phoneDisplay: asString(contact.phoneDisplay, def.contact.phoneDisplay),
      whatsappNumber:
        sanitizeWhatsappDigits(asString(contact.whatsappNumber, def.contact.whatsappNumber)) ||
        def.contact.whatsappNumber,
      instagramHandle: asString(contact.instagramHandle, def.contact.instagramHandle),
      instagramUrl: sanitizeHttpUrl(asString(contact.instagramUrl, def.contact.instagramUrl)),
      linkedinHandle: asString(contact.linkedinHandle, def.contact.linkedinHandle),
      linkedinUrl: sanitizeHttpUrl(asString(contact.linkedinUrl, def.contact.linkedinUrl)),
      location: asString(contact.location, def.contact.location),
    },
  };
}
