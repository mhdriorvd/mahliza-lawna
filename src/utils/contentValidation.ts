import { DEFAULT_PORTFOLIO_CONTENT } from '../data/defaultContent';
import type {
  EducationItem,
  ExperienceItem,
  GalleryItem,
  HeroHighlightCard,
  LanguageItem,
  PortfolioContent,
  PortfolioIconId,
} from '../types/cms';
import {
  sanitizeEmail,
  sanitizeHttpUrl,
  sanitizeImageSrc,
  sanitizeWhatsappDigits,
} from './url';

const VALID_ICON_IDS = new Set<PortfolioIconId>([
  'graduation',
  'compass',
  'briefcase',
  'globe',
  'plane',
  'mapPin',
  'award',
  'users',
  'megaphone',
  'microphone',
  'calendar',
  'clipboard',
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
      return {
        id: asString(card.id, `card-${index + 1}`),
        icon: VALID_ICON_IDS.has(iconCandidate) ? iconCandidate : fallback.icon,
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

function normalizeEducationItems(value: unknown): EducationItem[] {
  if (!Array.isArray(value)) return DEFAULT_PORTFOLIO_CONTENT.education.items.map((e) => ({ ...e }));
  return value
    .filter(isRecord)
    .map((item, index): EducationItem => {
      const id = asString(item.id, `edu-${index + 1}`);
      const fallback = DEFAULT_PORTFOLIO_CONTENT.education.items.find((entry) => entry.id === id);
      return {
        id,
        institution: asString(item.institution, ''),
        logo: sanitizeImageSrc(asString(item.logo, fallback?.logo ?? '')),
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

  return {
    meta: {
      siteTitle: asString(meta.siteTitle, def.meta.siteTitle),
      siteDescription: asString(meta.siteDescription, def.meta.siteDescription),
      ogImage: sanitizeImageSrc(asString(meta.ogImage, def.meta.ogImage)) || def.meta.ogImage,
      siteUrl: sanitizeHttpUrl(asString(meta.siteUrl, def.meta.siteUrl)),
      showFooterAdminLink:
        typeof meta.showFooterAdminLink === 'boolean'
          ? meta.showFooterAdminLink
          : def.meta.showFooterAdminLink,
      availabilityLabel: asString(meta.availabilityLabel, def.meta.availabilityLabel),
      fullName: asString(meta.fullName, def.meta.fullName),
      credentials: asString(meta.credentials, def.meta.credentials),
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
      softSkillsLabel: asString(personal.softSkillsLabel, def.personal.softSkillsLabel),
      softSkills: asStringArray(personal.softSkills, def.personal.softSkills)
        .map((line) => line.trim())
        .filter(Boolean),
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
      coreCompetencies: asStringArray(personal.coreCompetencies, def.personal.coreCompetencies)
        .map((line) => line.trim())
        .filter(Boolean),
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
