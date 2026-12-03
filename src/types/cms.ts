export type ExperienceCategory = string;

export type PortfolioIconId =
  | 'graduation'
  | 'compass'
  | 'briefcase'
  | 'globe'
  | 'plane'
  | 'mapPin'
  | 'award'
  | 'users'
  | 'megaphone'
  | 'microphone'
  | 'calendar'
  | 'clipboard'
  | 'chartBar'
  | 'trendingUp'
  | 'wallet'
  | 'building'
  | 'handshake'
  | 'target'
  | 'hotel'
  | 'utensils'
  | 'coffee'
  | 'truck'
  | 'camera'
  | 'video'
  | 'palette'
  | 'penTool'
  | 'sparkles'
  | 'music'
  | 'bookOpen'
  | 'share'
  | 'code'
  | 'laptop'
  | 'smartphone'
  | 'database'
  | 'cpu'
  | 'shield'
  | 'wrench'
  | 'layers'
  | 'rocket'
  | 'lightbulb'
  | 'heart'
  | 'stethoscope'
  | 'scale'
  | 'home'
  | 'leaf'
  | 'star'
  | 'checkBadge'
  | 'message';

export interface HeroHighlightCard {
  id: string;
  icon: PortfolioIconId;
  iconBg?: string;
  iconColor?: string;
  title: string;
  description: string;
  targetSection: '#education' | '#experience' | '#personal' | '#gallery' | '#contact';
}

export interface LanguageItem {
  id: string;
  name: string;
  level?: string;
  context: string;
}

export interface WorkStyleItem {
  id: string;
  title: string;
  description: string;
}

export type SoftwareLogoPresetId =
  | 'ms-office'
  | 'ms-word'
  | 'ms-excel'
  | 'ms-powerpoint'
  | 'google-workspace'
  | 'google-docs'
  | 'google-sheets'
  | 'canva'
  | 'capcut'
  | 'figma'
  | 'notion'
  | 'photoshop'
  | 'illustrator'
  | 'premiere'
  | 'trello'
  | 'slack'
  | 'zoom'
  | 'vscode'
  | 'sap'
  | 'generic';

export type LogoFitMode = 'contain' | 'cover';
export type LogoShape = 'rounded' | 'circle' | 'square' | 'none';
export type LogoBgMode = 'auto' | 'white' | 'transparent' | 'dark';
export type LogoPadding = 'none' | 'sm' | 'md';
export type LogoSizePreset = 'sm' | 'md' | 'lg';

export interface LogoDisplayStyle {
  size?: LogoSizePreset;
  shape?: LogoShape;
  bg?: LogoBgMode;
  fit?: LogoFitMode;
  padding?: LogoPadding;
  zoom?: number;
}

export interface SoftwareItem {
  id: string;
  name: string;
  presetLogo?: SoftwareLogoPresetId;
  customLogo?: string;
  logoStyle?: LogoDisplayStyle;
  rating: number;
}

export type ThemeRadiusStyle = 'rounded' | 'balanced' | 'sharp';

export type ThemeSectionKey =
  | 'navbar'
  | 'hero'
  | 'personal'
  | 'education'
  | 'experience'
  | 'gallery'
  | 'contact'
  | 'footer';

export interface SectionColorOverrides {
  bg?: string;
  heading?: string;
  body?: string;
  surface?: string;
  accent?: string;
}

export interface PortfolioTheme {
  displayFont: string;
  bodyFont: string;
  radiusStyle: ThemeRadiusStyle;
  colors: {
    canvas: string;
    surfaceAlt: string;
    card: string;
    dark: string;
    accent: string;
    accentText: string;
    ink: string;
    muted: string;
  };
  sections: Record<ThemeSectionKey, SectionColorOverrides>;
}

export interface EducationItem {
  id: string;
  institution: string;
  logo?: string;
  logoStyle?: LogoDisplayStyle;
  degree: string;
  faculty: string;
  period: string;
  highlight: string;
  status: 'Current' | 'Completed';
  summary: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  location: string;
  category: ExperienceCategory;
  featured: boolean;
  summary: string;
  responsibilities: string[];
}

export interface GalleryItem {
  id: string;
  image: string;
  alt: string;
  tag: string;
  title: string;
  description: string;
  focusX?: number;
  focusY?: number;
}

export interface PortfolioContent {
  theme: PortfolioTheme;
  meta: {
    siteTitle: string;
    siteDescription: string;
    ogImage: string;
    siteUrl: string;
    footerTitle: string;
    footerSubtext: string;
    showFooterNav: boolean;
    showFooterAdminLink: boolean;
    availabilityLabel: string;
    fullName: string;
    credentials: string;
    location: string;
    cvDriveUrl: string;
    cvButtonLabel: string;
    cmsPasscode: string;
  };
  hero: {
    greeting: string;
    firstName: string;
    lastName: string;
    intro: string;
    primaryCtaLabel: string;
    heroImage: string;
    heroImageAlt: string;
    cards: HeroHighlightCard[];
  };
  personal: {
    sectionLabel: string;
    heading: string;
    lead: string;
    paragraphs: string[];
    aboutImage: string;
    aboutImageAlt: string;
    careerFocusHeading: string;
    careerFocus: string[];
    skillsCategoryLabel: string;
    skillsHeading: string;
    hardSkillsLabel: string;
    hardSkills: string[];
    softwareLabel: string;
    softwareItems: SoftwareItem[];
    softSkillsLabel?: string;
    softSkills?: string[];
    languagesCategoryLabel: string;
    languagesHeading: string;
    languages: LanguageItem[];
    teamworkCategoryLabel: string;
    teamworkHeading: string;
    workStyleItems: WorkStyleItem[];
    coreCompetencies?: string[];
    softwareTools?: string[];
  };
  education: {
    sectionLabel: string;
    heading: string;
    intro: string;
    items: EducationItem[];
  };
  experience: {
    sectionLabel: string;
    heading: string;
    intro: string;
    categories: string[];
    progressionEnabled: boolean;
    progressionLabel: string;
    progressionFrom: string;
    progressionTo: string;
    supportingHeading: string;
    items: ExperienceItem[];
  };
  gallery: {
    sectionLabel: string;
    heading: string;
    intro: string;
    ctaLabel: string;
    items: GalleryItem[];
  };
  contact: {
    sectionLabel: string;
    heading: string;
    intro: string;
    email: string;
    phoneDisplay: string;
    whatsappNumber: string;
    instagramHandle: string;
    instagramUrl: string;
    linkedinHandle: string;
    linkedinUrl: string;
    location: string;
  };
}
