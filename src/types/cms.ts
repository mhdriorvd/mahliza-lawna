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
  | 'clipboard';

export interface HeroHighlightCard {
  id: string;
  icon: PortfolioIconId;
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

export interface EducationItem {
  id: string;
  institution: string;
  logo?: string;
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
  meta: {
    siteTitle: string;
    siteDescription: string;
    ogImage: string;
    siteUrl: string;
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
    softSkillsLabel: string;
    softSkills: string[];
    languagesCategoryLabel: string;
    languagesHeading: string;
    languages: LanguageItem[];
    teamworkCategoryLabel: string;
    teamworkHeading: string;
    coreCompetencies: string[];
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
