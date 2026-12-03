import { useEffect, useRef, useState } from 'react';
import { useCms } from '../context/CmsContext';
import type {
  EducationItem,
  ExperienceItem,
  GalleryItem,
  PortfolioContent,
  SoftwareLogoPresetId,
} from '../types/cms';
import { isValidPortfolioContent, normalizePortfolioContent } from '../utils/contentValidation';
import { resolveLogoFrameClasses } from '../utils/logoStyle';
import {
  HEX_COLOR_RE,
  SAFE_FONT_NAME_RE,
  THEME_SECTION_KEYS,
  THEME_SECTION_META,
} from '../utils/theme';
import { sanitizeEmail, sanitizeHttpUrl, sanitizeImageSrc } from '../utils/url';
import { GalleryFocusPicker } from './GalleryFocusPicker';
import { HeroCardIconPicker } from './HeroCardIconPicker';
import { LogoDisplayControls } from './LogoDisplayControls';
import { SOFTWARE_LOGO_PRESETS, SoftwareLogo } from './SoftwareLogo';
import { ThemeEditorPanel } from './ThemeEditorPanel';
import {
  ArrowUpRightIcon,
  CheckIcon,
  CloseIcon,
} from './Icons';

interface CmsAdminProps {
  onExit: () => void;
}

type AdminTab =
  | 'general'
  | 'theme'
  | 'hero'
  | 'personal'
  | 'education'
  | 'experience'
  | 'gallery'
  | 'contact'
  | 'publish';

const ADMIN_TABS: { id: AdminTab; label: string }[] = [
  { id: 'general', label: 'General & CV Link' },
  { id: 'theme', label: 'Theme & Style' },
  { id: 'hero', label: 'Hero Section' },
  { id: 'personal', label: 'Personal & Skills' },
  { id: 'education', label: 'Education' },
  { id: 'experience', label: 'Experience' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact & Socials' },
  { id: 'publish', label: 'Publish & Backup' },
];

const SESSION_UNLOCK_KEY = 'mahliza_cms_unlocked';

function linesToArray(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function CmsAdmin({ onExit }: CmsAdminProps) {
  const {
    content,
    hasLocalDraft,
    devApiWritable,
    devApiAuthenticated,
    devEnvPasscodeManaged,
    cmsStorageMode,
    authenticateDevCms,
    logoutDevCms,
    saveContent,
    resetToPublished,
    restoreFactoryDefault,
    uploadImage,
  } = useCms();

  const [staticUnlocked, setStaticUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const unlocked = devApiWritable ? devApiAuthenticated : staticUnlocked;

  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState<string | null>(null);
  const [authenticating, setAuthenticating] = useState(false);
  const [showPasscode, setShowPasscode] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const [draft, setDraft] = useState<PortfolioContent>(() => structuredClone(content));
  const [activeTab, setActiveTab] = useState<AdminTab>('general');
  const [expCategoryFilter, setExpCategoryFilter] = useState<string>('All');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(structuredClone(content));
    setDirty(false);
    setConfirmDiscard(false);
  }, [content]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const updateDraft = (updater: (prev: PortfolioContent) => PortfolioContent) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
    setConfirmDiscard(false);
    setFeedback(null);
  };

  const handleDiscardChanges = () => {
    setDraft(structuredClone(content));
    setDirty(false);
    setConfirmDiscard(false);
    setFeedback({
      kind: 'success',
      text: 'Discarded unsaved edits and restored your last saved content.',
    });
  };

  const handleUnlock = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = passcodeInput.trim();
    if (!cleaned) {
      setPasscodeError('Please enter the editor passcode.');
      return;
    }

    if (devApiWritable) {
      setAuthenticating(true);
      const res = await authenticateDevCms(cleaned);
      setAuthenticating(false);
      if (res.ok) {
        setPasscodeInput('');
        setPasscodeError(null);
      } else {
        setPasscodeError(res.error ?? 'Incorrect passcode.');
      }
      return;
    }

    const expected = content.meta.cmsPasscode || 'mahliza2026';
    if (cleaned === expected) {
      setStaticUnlocked(true);
      setPasscodeInput('');
      setPasscodeError(null);
      try {
        window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
      } catch {
        // Ignore private-browsing storage restrictions.
      }
    } else {
      setPasscodeError('Incorrect passcode. Check your saved CMS passcode or README.md.');
    }
  };

  const handleLock = async () => {
    setPasscodeInput('');
    setConfirmRestore(false);
    if (devApiWritable) {
      await logoutDevCms();
      return;
    }
    setStaticUnlocked(false);
    try {
      window.sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const handleSave = async () => {
    const cvUrl = draft.meta.cvDriveUrl.trim();
    if (cvUrl && !sanitizeHttpUrl(cvUrl)) {
      setActiveTab('general');
      setFeedback({
        kind: 'error',
        text: 'Google Drive CV URL must be a valid https:// or http:// link, or left empty.',
      });
      return;
    }

    if (draft.hero.heroImage.trim() && !sanitizeImageSrc(draft.hero.heroImage)) {
      setActiveTab('hero');
      setFeedback({
        kind: 'error',
        text: 'Hero image must be a valid /images/ path or http(s) URL.',
      });
      return;
    }

    for (let i = 0; i < draft.hero.cards.length; i += 1) {
      const card = draft.hero.cards[i];
      if (card.iconBg?.trim() && !HEX_COLOR_RE.test(card.iconBg.trim())) {
        setActiveTab('hero');
        setFeedback({
          kind: 'error',
          text: `Hero Card #${i + 1} icon background must be a valid hex color like #BFF16A.`,
        });
        return;
      }
      if (card.iconColor?.trim() && !HEX_COLOR_RE.test(card.iconColor.trim())) {
        setActiveTab('hero');
        setFeedback({
          kind: 'error',
          text: `Hero Card #${i + 1} icon color must be a valid hex color like #1A1F25.`,
        });
        return;
      }
    }

    if (draft.personal.aboutImage.trim() && !sanitizeImageSrc(draft.personal.aboutImage)) {
      setActiveTab('personal');
      setFeedback({
        kind: 'error',
        text: 'Personal portrait must be a valid /images/ path or http(s) URL.',
      });
      return;
    }

    const badSwLogoIdx = draft.personal.softwareItems.findIndex(
      (item) => Boolean(item.customLogo?.trim()) && !sanitizeImageSrc(item.customLogo ?? ''),
    );
    if (badSwLogoIdx !== -1) {
      setActiveTab('personal');
      setFeedback({
        kind: 'error',
        text: `Software item #${badSwLogoIdx + 1} custom logo must be a valid /images/ path or http(s) URL.`,
      });
      return;
    }

    if (!sanitizeEmail(draft.contact.email)) {
      setActiveTab('contact');
      setFeedback({
        kind: 'error',
        text: 'Please enter a valid contact email address.',
      });
      return;
    }

    const instagramUrl = draft.contact.instagramUrl.trim();
    if (instagramUrl && !sanitizeHttpUrl(instagramUrl)) {
      setActiveTab('contact');
      setFeedback({
        kind: 'error',
        text: 'Instagram URL must be a valid https:// or http:// link, or left empty.',
      });
      return;
    }

    const linkedinUrl = draft.contact.linkedinUrl.trim();
    if (linkedinUrl && !sanitizeHttpUrl(linkedinUrl)) {
      setActiveTab('contact');
      setFeedback({
        kind: 'error',
        text: 'LinkedIn URL must be a valid https:// or http:// link, or left empty.',
      });
      return;
    }

    const emptyCategoryIndex = draft.experience.categories.findIndex((cat) => !cat.trim());
    if (emptyCategoryIndex !== -1) {
      setActiveTab('experience');
      setFeedback({
        kind: 'error',
        text: `Experience Category #${emptyCategoryIndex + 1} cannot be blank. Rename or delete it before saving.`,
      });
      return;
    }

    const incompleteSlideIndex = draft.gallery.items.findIndex(
      (item) => !sanitizeImageSrc(item.image) || !item.title.trim(),
    );
    if (incompleteSlideIndex !== -1) {
      setActiveTab('gallery');
      setFeedback({
        kind: 'error',
        text: `Gallery Slide #${incompleteSlideIndex + 1} needs a valid photo and a slide title before saving, or delete the empty slide.`,
      });
      return;
    }

    const displayFont = draft.theme.displayFont.trim();
    const bodyFont = draft.theme.bodyFont.trim();
    if (!SAFE_FONT_NAME_RE.test(displayFont) || !SAFE_FONT_NAME_RE.test(bodyFont)) {
      setActiveTab('theme');
      setFeedback({
        kind: 'error',
        text: 'Theme font names must be 2 to 48 characters using letters, numbers, and spaces only.',
      });
      return;
    }

    for (const [colorKey, hexVal] of Object.entries(draft.theme.colors)) {
      if (!HEX_COLOR_RE.test(hexVal.trim())) {
        setActiveTab('theme');
        setFeedback({
          kind: 'error',
          text: `Global theme color "${colorKey}" must be a valid hex code like #16241C.`,
        });
        return;
      }
    }

    for (const secKey of THEME_SECTION_KEYS) {
      const overrides = draft.theme.sections[secKey];
      if (!overrides) continue;
      for (const [slotKey, hexVal] of Object.entries(overrides)) {
        if (hexVal && hexVal.trim() && !HEX_COLOR_RE.test(hexVal.trim())) {
          setActiveTab('theme');
          setFeedback({
            kind: 'error',
            text: `Section "${THEME_SECTION_META[secKey].label}" override "${slotKey}" must be a valid hex code or left empty.`,
          });
          return;
        }
      }
    }

    const payloadToSave: PortfolioContent =
      displayFont !== draft.theme.displayFont || bodyFont !== draft.theme.bodyFont
        ? {
            ...draft,
            theme: {
              ...draft.theme,
              displayFont,
              bodyFont,
            },
          }
        : draft;

    setSaving(true);
    const result = await saveContent(payloadToSave);
    setSaving(false);

    if (result.unauthorized) {
      setPasscodeError(result.message);
      return;
    }

    if (result.ok) {
      setDirty(false);
      setFeedback({ kind: 'success', text: result.message });
    } else {
      setFeedback({ kind: 'error', text: result.message });
    }
  };

  const handleUploadPhoto = async (target: string, file: File | undefined) => {
    if (!file) return;
    setUploadingField(target);
    setFeedback(null);

    const res = await uploadImage(file);
    setUploadingField(null);

    if (res.unauthorized) {
      setPasscodeError(res.error ?? 'CMS session expired. Please unlock again.');
      return;
    }

    if (!res.ok || !res.url) {
      setFeedback({ kind: 'error', text: res.error ?? 'Photo upload failed.' });
      return;
    }

    updateDraft((prev) => {
      if (target === 'hero') {
        return { ...prev, hero: { ...prev.hero, heroImage: res.url! } };
      }
      if (target === 'about') {
        return { ...prev, personal: { ...prev.personal, aboutImage: res.url! } };
      }
      if (target === 'ogImage') {
        return { ...prev, meta: { ...prev.meta, ogImage: res.url! } };
      }
      if (target.startsWith('edu-logo:')) {
        const eduId = target.slice('edu-logo:'.length);
        return {
          ...prev,
          education: {
            ...prev.education,
            items: prev.education.items.map((item) =>
              item.id === eduId ? { ...item, logo: res.url! } : item,
            ),
          },
        };
      }
      if (target.startsWith('sw-logo:')) {
        const swId = target.slice('sw-logo:'.length);
        return {
          ...prev,
          personal: {
            ...prev.personal,
            softwareItems: prev.personal.softwareItems.map((item) =>
              item.id === swId ? { ...item, customLogo: res.url! } : item,
            ),
          },
        };
      }
      return {
        ...prev,
        gallery: {
          ...prev.gallery,
          items: prev.gallery.items.map((item) =>
            item.id === target ? { ...item, image: res.url!, focusX: 50, focusY: 50 } : item,
          ),
        },
      };
    });
    setFeedback({
      kind: 'success',
      text:
        target === 'ogImage'
          ? 'Share preview image loaded into draft. Click Save Changes to publish.'
          : target.startsWith('edu-logo:')
            ? 'University logo loaded into draft. Click Save Changes to publish.'
            : target.startsWith('sw-logo:')
              ? 'Software logo loaded into draft. Click Save Changes to publish.'
              : 'Photo loaded into draft. Drag the photo preview to adjust framing if needed, then click Save Changes.',
    });
  };

  const handleAddGalleryItem = () => {
    const nextItem: GalleryItem = {
      id: `gal-${Date.now()}`,
      image: '',
      alt: '',
      tag: '',
      title: '',
      description: '',
      focusX: 50,
      focusY: 50,
    };
    updateDraft((prev) => ({
      ...prev,
      gallery: { ...prev.gallery, items: [...prev.gallery.items, nextItem] },
    }));
  };

  const handleMoveGalleryItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    updateDraft((prev) => {
      const next = [...prev.gallery.items];
      if (target < 0 || target >= next.length) return prev;
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, gallery: { ...prev.gallery, items: next } };
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([`${JSON.stringify(draft, null, 2)}\n`], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'content.json';
    link.click();
    URL.revokeObjectURL(url);
    setFeedback({
      kind: 'success',
      text: 'Downloaded content.json. Replace public/content.json before deploying static builds.',
    });
  };

  const handleImportJson = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      if (!isValidPortfolioContent(parsed)) {
        setFeedback({
          kind: 'error',
          text: 'Imported file is not a valid portfolio content.json structure.',
        });
        return;
      }
      setDraft(normalizePortfolioContent(parsed));
      setDirty(true);
      setFeedback({
        kind: 'success',
        text: 'Imported and sanitized JSON into editor. Review your changes and click Save Changes.',
      });
    } catch {
      setFeedback({ kind: 'error', text: 'Could not parse JSON file.' });
    }
  };

  const handleAddEducation = () => {
    const nextItem: EducationItem = {
      id: `edu-${Date.now()}`,
      institution: 'Institution Name',
      logo: '',
      degree: 'Degree or Program',
      faculty: 'Faculty or Department',
      period: '2026 - Present',
      highlight: '',
      status: 'Current',
      summary: 'Brief description of focus and achievements.',
    };
    updateDraft((prev) => ({
      ...prev,
      education: { ...prev.education, items: [nextItem, ...prev.education.items] },
    }));
  };

  const handleAddExperienceCategory = () => {
    const cleaned = newCategoryName.trim();
    if (!cleaned) {
      setFeedback({ kind: 'error', text: 'Enter a category name before clicking Add Category.' });
      return;
    }
    const duplicate = draft.experience.categories.some(
      (cat) => cat.trim().toLowerCase() === cleaned.toLowerCase(),
    );
    if (duplicate) {
      setFeedback({ kind: 'error', text: `Category "${cleaned}" already exists.` });
      return;
    }
    updateDraft((prev) => ({
      ...prev,
      experience: {
        ...prev.experience,
        categories: [...prev.experience.categories, cleaned],
      },
    }));
    setNewCategoryName('');
    setExpCategoryFilter(cleaned);
    setFeedback({
      kind: 'success',
      text: `Added category "${cleaned}". You can now add roles directly under it.`,
    });
  };

  const handleRenameExperienceCategory = (index: number, nextName: string) => {
    const prevName = draft.experience.categories[index];
    if (prevName === undefined) return;
    updateDraft((prev) => ({
      ...prev,
      experience: {
        ...prev.experience,
        categories: prev.experience.categories.map((cat, idx) => (idx === index ? nextName : cat)),
        items: prev.experience.items.map((item) =>
          item.category === prevName ? { ...item, category: nextName } : item,
        ),
      },
    }));
    if (expCategoryFilter === prevName) {
      setExpCategoryFilter(nextName);
    }
  };

  const handleDeleteExperienceCategory = (index: number) => {
    if (draft.experience.categories.length <= 1) {
      setFeedback({
        kind: 'error',
        text: 'At least one experience category must remain.',
      });
      return;
    }
    const removedName = draft.experience.categories[index];
    const remaining = draft.experience.categories.filter((_, idx) => idx !== index);
    const fallbackCategory = remaining[0];

    updateDraft((prev) => ({
      ...prev,
      experience: {
        ...prev.experience,
        categories: remaining,
        items: prev.experience.items.map((item) =>
          item.category === removedName ? { ...item, category: fallbackCategory } : item,
        ),
      },
    }));
    if (expCategoryFilter === removedName) {
      setExpCategoryFilter('All');
    }
    setFeedback({
      kind: 'success',
      text: `Deleted "${removedName}". Any roles inside it were moved to "${fallbackCategory}".`,
    });
  };

  const handleAddExperience = () => {
    const defaultCategory =
      expCategoryFilter !== 'All' && draft.experience.categories.includes(expCategoryFilter)
        ? expCategoryFilter
        : draft.experience.categories[0] || 'Operations & Travel';

    const nextItem: ExperienceItem = {
      id: `exp-${Date.now()}`,
      role: 'New Role Title',
      organization: 'Organization Name',
      period: '2026',
      location: 'Medan, Indonesia',
      category: defaultCategory,
      featured: false,
      summary: 'One-sentence overview of your contribution.',
      responsibilities: ['Key responsibility or measurable outcome.'],
    };
    updateDraft((prev) => ({
      ...prev,
      experience: { ...prev.experience, items: [nextItem, ...prev.experience.items] },
    }));
  };

  if (!unlocked) {
    return (
      <main className="min-h-screen bg-[#F5F5EB] text-[#1A1F25] flex items-center justify-center p-5">
        <div className="w-full max-w-md rounded-3xl bg-white border border-[#D8DAC8] p-7 sm:p-9 shadow-[0_18px_48px_rgba(26,31,37,0.1)]">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-lg bg-[#DEF4B4] px-3 py-1 text-xs font-display font-bold text-[#1A1F25]">
              Built-in Portfolio CMS
            </span>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#476208] hover:text-[#1A1F25] min-h-[44px] px-2"
            >
              <CloseIcon className="w-4 h-4" />
              <span>Back to Site</span>
            </button>
          </div>

          <h1 className="mt-5 font-display font-extrabold text-2xl text-[#1A1F25]">
            Unlock Content Editor
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#47524C]">
            {cmsStorageMode === 'cloudflare-r2'
              ? 'Authenticate with your Cloudflare CMS passcode to edit content, upload photos, and publish live to R2.'
              : devApiWritable
                ? 'Authenticate with the local dev server to edit content, upload photos, and write directly to public/content.json.'
                : 'Enter the local editor passcode to preview edits in your browser and export content.json.'}
          </p>

          <form onSubmit={(e) => void handleUnlock(e)} className="mt-6 space-y-4">
            <div>
              <label htmlFor="cms-passcode" className="block text-sm font-semibold text-[#1A1F25]">
                Editor Passcode
              </label>
              <input
                id="cms-passcode"
                type="password"
                autoComplete="current-password"
                value={passcodeInput}
                onChange={(e) => {
                  setPasscodeInput(e.target.value);
                  setPasscodeError(null);
                }}
                placeholder="Enter passcode"
                className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] focus:border-[#476208] bg-[#FAF9F2] px-4 min-h-[48px] text-[15px] text-[#1A1F25]"
              />
              {passcodeError && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-[#9E2A2B]">
                  Error: {passcodeError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={authenticating}
              className="w-full rounded-full bg-[#BFF16A] hover:bg-[#ACE44E] disabled:opacity-60 text-[#1A1F25] font-display font-bold text-sm min-h-[48px] transition-colors"
            >
              {authenticating ? 'Verifying...' : 'Open CMS Editor'}
            </button>
          </form>

          <p className="mt-5 text-xs text-[#505C55]">
            {devEnvPasscodeManaged
              ? 'Local passcode is managed via the CMS_PASSCODE environment variable.'
              : 'Use your configured CMS passcode (see README.md for local setup details).'}
          </p>
        </div>
      </main>
    );
  }

  const safeDraftCvUrl = sanitizeHttpUrl(draft.meta.cvDriveUrl);

  return (
    <div className="min-h-screen bg-[#F5F5EB] text-[#1A1F25]">
      <a href="#cms-editor-main" className="skip-link">
        Skip to CMS editor
      </a>

      <header className="sticky top-0 z-40 bg-white border-b border-[#DCDDCC]">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center rounded-lg bg-[#16241C] text-[#BFF16A] font-display font-bold text-xs px-3 py-1.5">
              Portfolio CMS
            </span>
            <span className="text-xs sm:text-sm font-medium text-[#47524C]">
              {cmsStorageMode === 'cloudflare-r2'
                ? 'Cloudflare R2 live mode: changes publish directly to your live site'
                : devApiWritable
                  ? 'Local dev mode: saves directly to public/content.json'
                  : 'Static preview mode: saves to browser draft + JSON export'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {dirty && !confirmDiscard && (
              <>
                <span className="rounded-full bg-[#DEF4B4] px-3 py-1 text-xs font-bold text-[#1A1F25]">
                  Unsaved edits
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmDiscard(true)}
                  className="inline-flex items-center justify-center rounded-full border border-[#9E2A2B] bg-white hover:bg-[#FFF5F5] text-[#9E2A2B] text-xs font-bold px-3.5 min-h-[44px] transition-colors"
                >
                  Discard Changes
                </button>
              </>
            )}
            {dirty && confirmDiscard && (
              <div className="flex flex-wrap items-center gap-2 rounded-full border border-[#9E2A2B] bg-[#FFF5F5] pl-3.5 pr-1.5 py-1">
                <span className="text-xs font-semibold text-[#9E2A2B]">Discard unsaved edits?</span>
                <button
                  type="button"
                  onClick={handleDiscardChanges}
                  className="rounded-full bg-[#9E2A2B] hover:bg-[#7E2021] text-white text-xs font-bold px-3 min-h-[36px] transition-colors"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDiscard(false)}
                  className="rounded-full border border-[#CFD2BF] bg-white hover:bg-[#F5F5EB] text-[#1A1F25] text-xs font-bold px-3 min-h-[36px] transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#CFD2BF] bg-white hover:bg-[#F5F5EB] text-[#1A1F25] text-sm font-semibold px-4 min-h-[44px] transition-colors"
            >
              <span>View Portfolio</span>
              <ArrowUpRightIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="inline-flex items-center justify-center rounded-full bg-[#BFF16A] hover:bg-[#ACE44E] disabled:opacity-60 text-[#1A1F25] font-display font-bold text-sm px-5 min-h-[44px] transition-colors"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => void handleLock()}
              className="inline-flex items-center justify-center rounded-full border border-[#DCDDCC] text-[#47524C] hover:text-[#1A1F25] text-xs font-semibold px-3.5 min-h-[44px]"
            >
              Lock
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {feedback && (
          <div
            role={feedback.kind === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className={`mb-6 flex items-center justify-between gap-3 rounded-2xl px-5 py-3 text-sm font-semibold border ${
              feedback.kind === 'error'
                ? 'bg-[#FFF5F5] border-[#9E2A2B] text-[#9E2A2B]'
                : 'bg-[#DEF4B4] border-[#6E9210] text-[#1A1F25]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {feedback.kind === 'success' && (
                <CheckIcon className="w-5 h-5 text-[#476208] shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss notification"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full text-current shrink-0"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <nav
            aria-label="CMS sections"
            className="lg:col-span-3 rounded-3xl bg-white border border-[#DCDDCC] p-3"
          >
            <p className="px-3 pt-2 pb-2 font-display font-bold text-xs uppercase tracking-[0.12em] text-[#476208]">
              Content Sections
            </p>
            <div className="flex flex-wrap lg:flex-col gap-1.5">
              {ADMIN_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center justify-between rounded-xl px-4 min-h-[44px] text-left text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#16241C] text-[#F5F5EB]'
                        : 'text-[#1A1F25] hover:bg-[#F5F5EB]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {isActive && (
                      <span
                        className="hidden lg:inline-block w-2 h-2 rounded-full bg-[#BFF16A]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </nav>

          <main
            id="cms-editor-main"
            className="lg:col-span-9 rounded-3xl bg-white border border-[#DCDDCC] p-5 sm:p-8"
          >
            {activeTab === 'theme' && (
              <ThemeEditorPanel
                theme={draft.theme}
                previewName={draft.meta.fullName}
                onChange={(nextTheme) =>
                  updateDraft((prev) => ({
                    ...prev,
                    theme: nextTheme,
                  }))
                }
                onResetNotice={() =>
                  setFeedback({
                    kind: 'success',
                    text: 'Theme draft reset to Organic Forest default. Click Save Changes to publish.',
                  })
                }
              />
            )}

            {activeTab === 'general' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display font-extrabold text-2xl text-[#1A1F25]">
                    General Settings &amp; Google Drive CV Link
                  </h1>
                  <p className="mt-1 text-sm text-[#47524C]">
                    Paste your shareable Google Drive CV link below so every CV button on the site
                    opens it directly.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F5F5EB] border border-[#CFD2BF] p-5 space-y-4">
                  <div>
                    <label
                      htmlFor="cms-cv-url"
                      className="block text-sm font-bold text-[#1A1F25]"
                    >
                      Google Drive CV URL
                    </label>
                    <input
                      id="cms-cv-url"
                      type="url"
                      value={draft.meta.cvDriveUrl}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          meta: { ...prev.meta, cvDriveUrl: e.target.value },
                        }))
                      }
                      placeholder="https://drive.google.com/file/d/YOUR_FILE_ID/view?usp=sharing"
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-white px-4 min-h-[48px] text-sm text-[#1A1F25]"
                    />
                    <p className="mt-1.5 text-xs text-[#47524C]">
                      Set Google Drive sharing to "Anyone with the link can view". Leave empty to
                      show the CV request dialog instead.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="cms-cv-label"
                        className="block text-sm font-semibold text-[#1A1F25]"
                      >
                        CV Button Label
                      </label>
                      <input
                        id="cms-cv-label"
                        type="text"
                        value={draft.meta.cvButtonLabel}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            meta: { ...prev.meta, cvButtonLabel: e.target.value },
                          }))
                        }
                        className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-white px-4 min-h-[46px] text-sm"
                      />
                    </div>
                    {safeDraftCvUrl && (
                      <div className="flex items-end">
                        <a
                          href={safeDraftCvUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-[#16241C] text-[#F5F5EB] text-sm font-semibold px-5 min-h-[46px]"
                        >
                          <span>Test Drive Link</span>
                          <ArrowUpRightIcon className="w-4 h-4" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="cms-full-name"
                      className="block text-sm font-semibold text-[#1A1F25]"
                    >
                      Full Name
                    </label>
                    <input
                      id="cms-full-name"
                      type="text"
                      value={draft.meta.fullName}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          meta: { ...prev.meta, fullName: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cms-credentials"
                      className="block text-sm font-semibold text-[#1A1F25]"
                    >
                      Credentials / Title Suffix
                    </label>
                    <input
                      id="cms-credentials"
                      type="text"
                      value={draft.meta.credentials}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          meta: { ...prev.meta, credentials: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cms-availability"
                      className="block text-sm font-semibold text-[#1A1F25]"
                    >
                      Availability Label
                    </label>
                    <input
                      id="cms-availability"
                      type="text"
                      value={draft.meta.availabilityLabel}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          meta: { ...prev.meta, availabilityLabel: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cms-site-title"
                      className="block text-sm font-semibold text-[#1A1F25]"
                    >
                      Browser Tab Title
                    </label>
                    <input
                      id="cms-site-title"
                      type="text"
                      value={draft.meta.siteTitle}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          meta: { ...prev.meta, siteTitle: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cms-new-passcode"
                      className="block text-sm font-semibold text-[#1A1F25]"
                    >
                      Local Editor Passcode
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        id="cms-new-passcode"
                        type={showPasscode ? 'text' : 'password'}
                        autoComplete="new-password"
                        disabled={devEnvPasscodeManaged}
                        value={draft.meta.cmsPasscode}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            meta: { ...prev.meta, cmsPasscode: e.target.value },
                          }))
                        }
                        className="flex-1 rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] disabled:opacity-60 px-4 min-h-[46px] text-sm"
                      />
                      <button
                        type="button"
                        disabled={devEnvPasscodeManaged}
                        onClick={() => setShowPasscode((prev) => !prev)}
                        className="rounded-xl border border-[#CFD2BF] bg-white hover:bg-[#ECECE0] disabled:opacity-50 px-3.5 min-h-[46px] text-xs font-bold text-[#1A1F25]"
                      >
                        {showPasscode ? 'Hide' : 'Show'}
                      </button>
                    </div>
                    {devEnvPasscodeManaged && (
                      <p className="mt-1 text-xs text-[#505C55]">
                        Overridden locally by CMS_PASSCODE in your environment.
                      </p>
                    )}
                  </div>
                </div>

                {/* SEO & Social Share Preview (OG Image) */}
                <div className="rounded-2xl bg-[#F5F5EB] border border-[#CFD2BF] p-5 space-y-5">
                  <div>
                    <h2 className="font-display font-bold text-sm uppercase tracking-[0.08em] text-[#476208]">
                      SEO &amp; Social Share Preview (OG Image)
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#47524C]">
                      Controls how your portfolio link looks when shared on WhatsApp, LinkedIn, or
                      email.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-5 space-y-2">
                      <span className="block text-xs font-display font-bold uppercase tracking-[0.06em] text-[#476208]">
                        Link Share Card Preview
                      </span>
                      <div className="overflow-hidden rounded-2xl bg-white border border-[#DCDDCC] shadow-xs">
                        <div className="aspect-[1.91/1] w-full bg-[#1C3325] overflow-hidden">
                          {draft.meta.ogImage.trim() ? (
                            <img
                              src={draft.meta.ogImage}
                              alt="Social share card preview"
                              className="w-full h-full object-cover object-top block"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-[#C8D4CC] p-4 text-center">
                              No share preview image selected
                            </div>
                          )}
                        </div>
                        <div className="p-3.5 space-y-1">
                          <p className="text-[11px] font-mono uppercase tracking-[0.04em] text-[#505C55] truncate">
                            {draft.meta.siteUrl.trim().replace(/^https?:\/\//i, '') ||
                              'your-portfolio-domain.com'}
                          </p>
                          <p className="font-display font-bold text-sm text-[#1A1F25] line-clamp-1">
                            {draft.meta.siteTitle || draft.meta.fullName}
                          </p>
                          <p className="text-xs leading-relaxed text-[#47524C] line-clamp-2">
                            {draft.meta.siteDescription}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-7 space-y-4">
                      <div>
                        <label htmlFor="cms-og-image" className="block text-xs font-semibold">
                          Share Preview Image (og:image)
                        </label>
                        <div className="mt-1 flex gap-2">
                          <input
                            id="cms-og-image"
                            type="text"
                            value={draft.meta.ogImage}
                            placeholder="/images/mahliza-hero.jpg"
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                meta: { ...prev.meta, ogImage: e.target.value },
                              }))
                            }
                            className="flex-1 rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                          />
                          <label className="inline-flex items-center justify-center rounded-xl bg-[#ECECE0] hover:bg-[#DFE0D0] px-4 min-h-[44px] text-xs font-bold text-[#1A1F25] focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-[#476208]">
                            <span>
                              {uploadingField === 'ogImage' ? 'Loading...' : 'Upload'}
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="sr-only"
                              onChange={(e) => {
                                void handleUploadPhoto('ogImage', e.target.files?.[0]);
                                e.currentTarget.value = '';
                              }}
                            />
                          </label>
                        </div>
                        <p className="mt-1 text-[11px] text-[#505C55]">
                          Recommended ratio 1200x630 (landscape) or your hero photo. Baked into
                          index.html automatically during build.
                        </p>
                      </div>

                      <div>
                        <label htmlFor="cms-site-desc" className="block text-xs font-semibold">
                          Meta &amp; Social Share Description
                        </label>
                        <textarea
                          id="cms-site-desc"
                          rows={2}
                          value={draft.meta.siteDescription}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              meta: { ...prev.meta, siteDescription: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="cms-site-url" className="block text-xs font-semibold">
                          Public Website URL (optional, used for og:url &amp; full image URL on deploy)
                        </label>
                        <input
                          id="cms-site-url"
                          type="url"
                          value={draft.meta.siteUrl}
                          placeholder="https://mahlizalawna.my.id"
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              meta: { ...prev.meta, siteUrl: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Settings */}
                <div className="rounded-2xl bg-[#F5F5EB] border border-[#CFD2BF] p-5 space-y-4">
                  <div>
                    <h2 className="font-display font-bold text-sm uppercase tracking-[0.08em] text-[#476208]">
                      Footer Settings
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#47524C]">
                      Customize the footer title, copyright text, and footer navigation links.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label htmlFor="cms-footer-title" className="block text-xs font-semibold">
                        Footer Title (Bold top line)
                      </label>
                      <input
                        id="cms-footer-title"
                        type="text"
                        value={draft.meta.footerTitle}
                        placeholder="Mahliza Lawna Sembiring, A.Md. Par"
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            meta: { ...prev.meta, footerTitle: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm font-semibold"
                      />
                    </div>

                    <div>
                      <label htmlFor="cms-footer-subtext" className="block text-xs font-semibold">
                        Footer Copyright / Subtext (press Enter for manual line breaks)
                      </label>
                      <textarea
                        id="cms-footer-subtext"
                        rows={2}
                        value={draft.meta.footerSubtext}
                        placeholder="© 2026 Mahliza Lawna Sembiring. All rights reserved."
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            meta: { ...prev.meta, footerSubtext: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-white border border-[#DCDDCC] p-3.5">
                        <label
                          htmlFor="cms-footer-nav-toggle"
                          className="flex items-start gap-3 cursor-pointer"
                        >
                          <input
                            id="cms-footer-nav-toggle"
                            type="checkbox"
                            checked={draft.meta.showFooterNav}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                meta: { ...prev.meta, showFooterNav: e.target.checked },
                              }))
                            }
                            className="mt-0.5 h-5 w-5 rounded border-[#CFD2BF] accent-[#16241C] shrink-0"
                          />
                          <span>
                            <span className="block text-sm font-bold text-[#1A1F25]">
                              Show section links in Footer
                            </span>
                            <span className="mt-0.5 block text-xs leading-relaxed text-[#47524C]">
                              Displays Home, Personal, Education, Experience, Gallery, and Contact
                              shortcuts on the right side.
                            </span>
                          </span>
                        </label>
                      </div>

                      <div className="rounded-xl bg-white border border-[#DCDDCC] p-3.5">
                        <label
                          htmlFor="cms-footer-admin-toggle"
                          className="flex items-start gap-3 cursor-pointer"
                        >
                          <input
                            id="cms-footer-admin-toggle"
                            type="checkbox"
                            checked={draft.meta.showFooterAdminLink}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                meta: { ...prev.meta, showFooterAdminLink: e.target.checked },
                              }))
                            }
                            className="mt-0.5 h-5 w-5 rounded border-[#CFD2BF] accent-[#16241C] shrink-0"
                          />
                          <span>
                            <span className="block text-sm font-bold text-[#1A1F25]">
                              Show &quot;CMS Admin&quot; button in Footer
                            </span>
                            <span className="mt-0.5 block text-xs leading-relaxed text-[#47524C]">
                              Recommended OFF for recruiters. You can always open{' '}
                              <code className="font-mono text-[11px] bg-[#ECECE0] px-1 py-0.5 rounded">
                                /admin
                              </code>{' '}
                              directly in the browser bar.
                            </span>
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'hero' && (
              <div className="space-y-6">
                <h1 className="font-display font-extrabold text-2xl text-[#1A1F25]">
                  Hero Section &amp; Floating Cards
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="hero-greeting" className="block text-sm font-semibold">
                      Greeting Line
                    </label>
                    <input
                      id="hero-greeting"
                      type="text"
                      value={draft.hero.greeting}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, greeting: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="hero-first" className="block text-sm font-semibold">
                      Headline Line 2
                    </label>
                    <input
                      id="hero-first"
                      type="text"
                      value={draft.hero.firstName}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, firstName: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="hero-last" className="block text-sm font-semibold">
                      Headline Line 3
                    </label>
                    <input
                      id="hero-last"
                      type="text"
                      value={draft.hero.lastName}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, lastName: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="hero-intro" className="block text-sm font-semibold">
                    Hero Summary Paragraph
                  </label>
                  <textarea
                    id="hero-intro"
                    rows={3}
                    value={draft.hero.intro}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, intro: e.target.value },
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] p-4 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="hero-cta" className="block text-sm font-semibold">
                      Primary CTA Label
                    </label>
                    <input
                      id="hero-cta"
                      type="text"
                      value={draft.hero.primaryCtaLabel}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, primaryCtaLabel: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="hero-img-url" className="block text-sm font-semibold">
                      Hero Portrait Path or URL
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        id="hero-img-url"
                        type="text"
                        value={draft.hero.heroImage}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, heroImage: e.target.value },
                          }))
                        }
                        className="flex-1 rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                      />
                      <label className="inline-flex items-center justify-center rounded-xl bg-[#ECECE0] hover:bg-[#DFE0D0] px-4 min-h-[46px] text-xs font-bold text-[#1A1F25] focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-[#476208]">
                        <span>{uploadingField === 'hero' ? 'Loading...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={(e) => {
                            void handleUploadPhoto('hero', e.target.files?.[0]);
                            e.currentTarget.value = '';
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E6E7D9] space-y-4">
                  <h2 className="font-display font-bold text-lg text-[#1A1F25]">
                    Floating Highlight Cards (2)
                  </h2>
                  {draft.hero.cards.map((card, index) => (
                    <div
                      key={card.id}
                      className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-4 space-y-3"
                    >
                      <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#476208]">
                        Card {index + 1}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor={`hero-card-title-${card.id}`}
                            className="block text-xs font-semibold"
                          >
                            Card Title
                          </label>
                          <input
                            id={`hero-card-title-${card.id}`}
                            type="text"
                            value={card.title}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                hero: {
                                  ...prev.hero,
                                  cards: prev.hero.cards.map((c) =>
                                    c.id === card.id ? { ...c, title: e.target.value } : c,
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`hero-card-target-${card.id}`}
                            className="block text-xs font-semibold"
                          >
                            Target Section
                          </label>
                          <select
                            id={`hero-card-target-${card.id}`}
                            value={card.targetSection}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                hero: {
                                  ...prev.hero,
                                  cards: prev.hero.cards.map((c) =>
                                    c.id === card.id
                                      ? {
                                          ...c,
                                          targetSection: e.target
                                            .value as PortfolioContent['hero']['cards'][number]['targetSection'],
                                        }
                                      : c,
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                          >
                            <option value="#education">#education</option>
                            <option value="#experience">#experience</option>
                            <option value="#personal">#personal</option>
                            <option value="#gallery">#gallery</option>
                            <option value="#contact">#contact</option>
                          </select>
                        </div>
                      </div>
                      <HeroCardIconPicker
                        cardId={card.id}
                        cardIndex={index}
                        selectedIcon={card.icon}
                        iconBg={card.iconBg}
                        iconColor={card.iconColor}
                        themeAccent={draft.theme.colors.accent}
                        themeInk={draft.theme.colors.ink}
                        onChange={(patch) =>
                          updateDraft((prev) => ({
                            ...prev,
                            hero: {
                              ...prev.hero,
                              cards: prev.hero.cards.map((c) =>
                                c.id === card.id ? { ...c, ...patch } : c,
                              ),
                            },
                          }))
                        }
                      />
                      <div>
                        <label
                          htmlFor={`hero-card-desc-${card.id}`}
                          className="block text-xs font-semibold"
                        >
                          Card Description
                        </label>
                        <textarea
                          id={`hero-card-desc-${card.id}`}
                          rows={2}
                          value={card.description}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              hero: {
                                ...prev.hero,
                                cards: prev.hero.cards.map((c) =>
                                  c.id === card.id ? { ...c, description: e.target.value } : c,
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'personal' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display font-extrabold text-2xl text-[#1A1F25]">
                    Personal Profile, Skills &amp; Languages
                  </h1>
                  <p className="mt-1 text-sm text-[#47524C]">
                    Edit profile narrative, target areas, and all category titles and items across
                    the Left Card (Hard Skills &amp; Software), Top-Right Card (Languages), and
                    Bottom-Right Card (How I Work With Teams).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="personal-section-label" className="block text-sm font-semibold">
                      Section Label
                    </label>
                    <input
                      id="personal-section-label"
                      type="text"
                      value={draft.personal.sectionLabel}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          personal: { ...prev.personal, sectionLabel: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="personal-heading" className="block text-sm font-semibold">
                      Section Heading
                    </label>
                    <input
                      id="personal-heading"
                      type="text"
                      value={draft.personal.heading}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          personal: { ...prev.personal, heading: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="personal-lead" className="block text-sm font-semibold">
                    Lead Statement
                  </label>
                  <textarea
                    id="personal-lead"
                    rows={2}
                    value={draft.personal.lead}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, lead: e.target.value },
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] p-4 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="personal-paragraphs" className="block text-sm font-semibold">
                    Profile Paragraphs (one paragraph per line)
                  </label>
                  <textarea
                    id="personal-paragraphs"
                    rows={5}
                    value={draft.personal.paragraphs.join('\n')}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, paragraphs: e.target.value.split('\n') },
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] p-4 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="about-img-url" className="block text-sm font-semibold">
                    Personal Portrait Path or URL
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      id="about-img-url"
                      type="text"
                      value={draft.personal.aboutImage}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          personal: { ...prev.personal, aboutImage: e.target.value },
                        }))
                      }
                      className="flex-1 rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                    <label className="inline-flex items-center justify-center rounded-xl bg-[#ECECE0] hover:bg-[#DFE0D0] px-4 min-h-[46px] text-xs font-bold text-[#1A1F25] focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-[#476208]">
                      <span>{uploadingField === 'about' ? 'Loading...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          void handleUploadPhoto('about', e.target.files?.[0]);
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5 space-y-4">
                  <h2 className="font-display font-bold text-sm uppercase tracking-[0.08em] text-[#476208]">
                    Target Areas
                  </h2>
                  <div>
                    <label htmlFor="personal-focus-heading" className="block text-xs font-semibold">
                      Target Areas Category Label
                    </label>
                    <input
                      id="personal-focus-heading"
                      type="text"
                      value={draft.personal.careerFocusHeading}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          personal: { ...prev.personal, careerFocusHeading: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="personal-focus" className="block text-xs font-semibold">
                      Target Areas List (one per line)
                    </label>
                    <textarea
                      id="personal-focus"
                      rows={4}
                      value={draft.personal.careerFocus.join('\n')}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          personal: {
                            ...prev.personal,
                            careerFocus: e.target.value.split('\n'),
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                    />
                  </div>
                </div>

                {/* Left Card: Hard Skills & Software */}
                <div className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5 space-y-5">
                  <div>
                    <h2 className="font-display font-bold text-sm uppercase tracking-[0.08em] text-[#476208]">
                      Left Card: Hard Skills &amp; Software
                    </h2>
                    <p className="mt-1 text-xs text-[#47524C]">
                      Controls the full-height left card. Both right-side cards automatically match
                      half of this card&apos;s height on desktop.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="skills-cat-label" className="block text-xs font-semibold">
                        Card Category Label
                      </label>
                      <input
                        id="skills-cat-label"
                        type="text"
                        value={draft.personal.skillsCategoryLabel}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, skillsCategoryLabel: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="skills-heading" className="block text-xs font-semibold">
                        Card Heading
                      </label>
                      <input
                        id="skills-heading"
                        type="text"
                        value={draft.personal.skillsHeading}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, skillsHeading: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                      />
                    </div>
                  </div>

                  {/* Sub-Category 1: Hard Skills */}
                  <div className="space-y-2.5 pt-2 border-t border-[#DCDDCC]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label htmlFor="hard-skills-label" className="block text-xs font-semibold">
                          Sub-Category 1 Title (Hard Skills)
                        </label>
                        <input
                          id="hard-skills-label"
                          type="text"
                          value={draft.personal.hardSkillsLabel}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              personal: { ...prev.personal, hardSkillsLabel: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="software-section-label" className="block text-xs font-semibold">
                          Sub-Category 2 Title (Software)
                        </label>
                        <input
                          id="software-section-label"
                          type="text"
                          value={draft.personal.softwareLabel}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              personal: { ...prev.personal, softwareLabel: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="hard-skills-list" className="block text-xs font-semibold">
                        Hard Skills Items (one per line)
                      </label>
                      <textarea
                        id="hard-skills-list"
                        rows={5}
                        value={draft.personal.hardSkills.join('\n')}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            personal: {
                              ...prev.personal,
                              hardSkills: e.target.value.split('\n'),
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                      />
                    </div>
                  </div>

                  {/* Sub-Category 2: Software with Logo & Star Rating */}
                  <div className="space-y-3 pt-3 border-t border-[#DCDDCC]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display font-bold text-xs uppercase tracking-[0.08em] text-[#476208]">
                          Software &amp; Tools ({draft.personal.softwareItems.length})
                        </h3>
                        <p className="mt-0.5 text-xs text-[#47524C]">
                          Pick a 1-click preset logo or upload a custom logo (PNG/JPG/WebP), and
                          set 1 to 5 gold proficiency stars (or Hide).
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            personal: {
                              ...prev.personal,
                              softwareItems: [
                                ...prev.personal.softwareItems,
                                {
                                  id: `sw-${Date.now()}`,
                                  name: 'New Software',
                                  presetLogo: 'generic',
                                  rating: 4,
                                },
                              ],
                            },
                          }))
                        }
                        className="rounded-full bg-[#DEF4B4] hover:bg-[#BFF16A] text-[#1A1F25] text-xs font-bold px-4 min-h-[44px]"
                      >
                        Add Software
                      </button>
                    </div>

                    {draft.personal.softwareItems.length === 0 ? (
                      <p className="rounded-xl bg-white border border-dashed border-[#CFD2BF] p-4 text-xs text-[#505C55]">
                        No software tools yet. Click &quot;Add Software&quot; to add tools with
                        logos and star ratings.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {draft.personal.softwareItems.map((tool, index) => {
                          const uploadTarget = `sw-logo:${tool.id}`;
                          return (
                            <div
                              key={tool.id}
                              className="rounded-2xl bg-white border border-[#DCDDCC] p-4 space-y-3.5"
                            >
                              <div className="flex flex-wrap items-center gap-3">
                                <div className="inline-flex items-center justify-center rounded-xl bg-[#F5F5EB] border border-[#E2E4D7] p-1.5 shrink-0">
                                  <SoftwareLogo
                                    presetLogo={tool.presetLogo}
                                    customLogo={tool.customLogo}
                                    logoStyle={tool.logoStyle}
                                    name={tool.name}
                                    previewInCms
                                  />
                                </div>

                                <div className="flex-1 min-w-[180px]">
                                  <label
                                    htmlFor={`sw-name-${tool.id}`}
                                    className="block text-xs font-semibold text-[#1A1F25]"
                                  >
                                    Software Name
                                  </label>
                                  <input
                                    id={`sw-name-${tool.id}`}
                                    type="text"
                                    value={tool.name}
                                    onChange={(e) =>
                                      updateDraft((prev) => ({
                                        ...prev,
                                        personal: {
                                          ...prev.personal,
                                          softwareItems: prev.personal.softwareItems.map((item) =>
                                            item.id === tool.id
                                              ? { ...item, name: e.target.value }
                                              : item,
                                          ),
                                        },
                                      }))
                                    }
                                    className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-3.5 min-h-[42px] text-sm font-semibold"
                                  />
                                </div>

                                <div className="flex items-center gap-1.5 self-end">
                                  <button
                                    type="button"
                                    disabled={index === 0}
                                    aria-label={`Move ${tool.name} up`}
                                    onClick={() =>
                                      updateDraft((prev) => {
                                        const list = [...prev.personal.softwareItems];
                                        [list[index - 1], list[index]] = [
                                          list[index],
                                          list[index - 1],
                                        ];
                                        return {
                                          ...prev,
                                          personal: { ...prev.personal, softwareItems: list },
                                        };
                                      })
                                    }
                                    className="rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] hover:bg-[#ECECE0] disabled:opacity-40 text-xs font-bold px-2.5 min-h-[40px]"
                                  >
                                    Up
                                  </button>
                                  <button
                                    type="button"
                                    disabled={index === draft.personal.softwareItems.length - 1}
                                    aria-label={`Move ${tool.name} down`}
                                    onClick={() =>
                                      updateDraft((prev) => {
                                        const list = [...prev.personal.softwareItems];
                                        [list[index + 1], list[index]] = [
                                          list[index],
                                          list[index + 1],
                                        ];
                                        return {
                                          ...prev,
                                          personal: { ...prev.personal, softwareItems: list },
                                        };
                                      })
                                    }
                                    className="rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] hover:bg-[#ECECE0] disabled:opacity-40 text-xs font-bold px-2.5 min-h-[40px]"
                                  >
                                    Down
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateDraft((prev) => ({
                                        ...prev,
                                        personal: {
                                          ...prev.personal,
                                          softwareItems: prev.personal.softwareItems.filter(
                                            (item) => item.id !== tool.id,
                                          ),
                                        },
                                      }))
                                    }
                                    className="rounded-xl border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] text-xs font-bold px-3 min-h-[40px]"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label
                                    htmlFor={`sw-preset-${tool.id}`}
                                    className="block text-xs font-semibold text-[#1A1F25]"
                                  >
                                    Built-in Logo Preset
                                  </label>
                                  <select
                                    id={`sw-preset-${tool.id}`}
                                    value={tool.presetLogo ?? 'generic'}
                                    onChange={(e) => {
                                      const nextPreset = e.target.value as SoftwareLogoPresetId;
                                      updateDraft((prev) => ({
                                        ...prev,
                                        personal: {
                                          ...prev.personal,
                                          softwareItems: prev.personal.softwareItems.map((item) =>
                                            item.id === tool.id
                                              ? {
                                                  ...item,
                                                  presetLogo: nextPreset,
                                                  customLogo: '',
                                                }
                                              : item,
                                          ),
                                        },
                                      }));
                                    }}
                                    className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-3 min-h-[42px] text-sm"
                                  >
                                    {SOFTWARE_LOGO_PRESETS.map((preset) => (
                                      <option key={preset.id} value={preset.id}>
                                        {preset.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <span className="block text-xs font-semibold text-[#1A1F25]">
                                    Proficiency Stars ({tool.rating > 0 ? `${tool.rating}/5` : 'Hidden'})
                                  </span>
                                  <div className="mt-1 flex flex-wrap items-center gap-1 min-h-[42px]">
                                    {[1, 2, 3, 4, 5].map((star) => {
                                      const active = star <= tool.rating;
                                      return (
                                        <button
                                          key={star}
                                          type="button"
                                          aria-label={`Set ${tool.name} rating to ${star} out of 5`}
                                          aria-pressed={tool.rating === star}
                                          onClick={() =>
                                            updateDraft((prev) => ({
                                              ...prev,
                                              personal: {
                                                ...prev.personal,
                                                softwareItems: prev.personal.softwareItems.map(
                                                  (item) =>
                                                    item.id === tool.id
                                                      ? { ...item, rating: star }
                                                      : item,
                                                ),
                                              },
                                            }))
                                          }
                                          className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#DCDDCC] bg-[#FAF9F2] hover:border-[#D99B00] transition-colors"
                                        >
                                          <svg
                                            viewBox="0 0 20 20"
                                            className={`w-4 h-4 ${
                                              active ? 'text-[#D99B00]' : 'text-[#CFCFC2]'
                                            }`}
                                            fill="currentColor"
                                            aria-hidden="true"
                                          >
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.96a1 1 0 0 0 .95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 0 0-.364 1.118l1.287 3.96c.3.921-.755 1.688-1.54 1.118l-3.367-2.447a1 1 0 0 0-1.176 0l-3.367 2.447c-.785.57-1.84-.197-1.54-1.118l1.287-3.96a1 1 0 0 0-.364-1.118L2.063 9.387c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 0 0 .95-.69l1.286-3.96Z" />
                                          </svg>
                                        </button>
                                      );
                                    })}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateDraft((prev) => ({
                                          ...prev,
                                          personal: {
                                            ...prev.personal,
                                            softwareItems: prev.personal.softwareItems.map(
                                              (item) =>
                                                item.id === tool.id
                                                  ? { ...item, rating: 0 }
                                                  : item,
                                            ),
                                          },
                                        }))
                                      }
                                      className={`ml-1 rounded-lg border px-2.5 h-9 text-xs font-semibold transition-colors ${
                                        tool.rating === 0
                                          ? 'bg-[#16241C] border-[#16241C] text-[#F5F5EB]'
                                          : 'bg-white border-[#CFD2BF] text-[#47524C] hover:bg-[#F5F5EB]'
                                      }`}
                                    >
                                      Hide
                                    </button>
                                  </div>
                                </div>
                              </div>

                              <div>
                                <label
                                  htmlFor={`sw-custom-logo-${tool.id}`}
                                  className="block text-xs font-semibold text-[#47524C]"
                                >
                                  Or Upload Custom Logo (optional, overrides preset)
                                </label>
                                <div className="mt-1 flex flex-wrap sm:flex-nowrap gap-2">
                                  <input
                                    id={`sw-custom-logo-${tool.id}`}
                                    type="text"
                                    placeholder="/images/logos/custom.png or leave empty to use preset"
                                    value={tool.customLogo ?? ''}
                                    onChange={(e) =>
                                      updateDraft((prev) => ({
                                        ...prev,
                                        personal: {
                                          ...prev.personal,
                                          softwareItems: prev.personal.softwareItems.map((item) =>
                                            item.id === tool.id
                                              ? { ...item, customLogo: e.target.value }
                                              : item,
                                          ),
                                        },
                                      }))
                                    }
                                    className="flex-1 min-w-[180px] rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-3.5 min-h-[42px] text-xs"
                                  />
                                  <label className="inline-flex items-center justify-center rounded-xl bg-[#ECECE0] hover:bg-[#DFE0D0] px-3.5 min-h-[42px] text-xs font-bold text-[#1A1F25] focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-[#476208]">
                                    <span>
                                      {uploadingField === uploadTarget ? 'Loading...' : 'Upload'}
                                    </span>
                                    <input
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp"
                                      className="sr-only"
                                      onChange={(e) => {
                                        void handleUploadPhoto(uploadTarget, e.target.files?.[0]);
                                        e.currentTarget.value = '';
                                      }}
                                    />
                                  </label>
                                  {tool.customLogo && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateDraft((prev) => ({
                                          ...prev,
                                          personal: {
                                            ...prev.personal,
                                            softwareItems: prev.personal.softwareItems.map(
                                              (item) =>
                                                item.id === tool.id
                                                  ? { ...item, customLogo: '' }
                                                  : item,
                                            ),
                                          },
                                        }))
                                      }
                                      className="rounded-xl border border-[#CFD2BF] bg-white hover:bg-[#F5F5EB] text-[#47524C] text-xs font-semibold px-3 min-h-[42px]"
                                    >
                                      Use Preset
                                    </button>
                                  )}
                                </div>
                              </div>

                              <LogoDisplayControls
                                idPrefix={`sw-style-${tool.id}`}
                                context="software"
                                value={tool.logoStyle}
                                onChange={(nextStyle) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    personal: {
                                      ...prev.personal,
                                      softwareItems: prev.personal.softwareItems.map((item) =>
                                        item.id === tool.id
                                          ? { ...item, logoStyle: nextStyle }
                                          : item,
                                      ),
                                    },
                                  }))
                                }
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Top-Right Card: Languages */}
                <div className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display font-bold text-sm uppercase tracking-[0.08em] text-[#476208]">
                      Top-Right Card: Languages
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          personal: {
                            ...prev.personal,
                            languages: [
                              ...prev.personal.languages,
                              {
                                id: `lang-${Date.now()}`,
                                name: 'New Language',
                                level: 'Conversational',
                                context: 'Context of use.',
                              },
                            ],
                          },
                        }))
                      }
                      className="rounded-full bg-[#DEF4B4] hover:bg-[#BFF16A] text-[#1A1F25] text-xs font-bold px-4 min-h-[44px]"
                    >
                      Add Language
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="lang-cat-label" className="block text-xs font-semibold">
                        Card Category Label
                      </label>
                      <input
                        id="lang-cat-label"
                        type="text"
                        value={draft.personal.languagesCategoryLabel}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, languagesCategoryLabel: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="lang-heading" className="block text-xs font-semibold">
                        Card Heading
                      </label>
                      <input
                        id="lang-heading"
                        type="text"
                        value={draft.personal.languagesHeading}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, languagesHeading: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                      />
                    </div>
                  </div>

                  {draft.personal.languages.map((lang) => (
                    <div
                      key={lang.id}
                      className="rounded-2xl bg-white border border-[#DCDDCC] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                    >
                      <div className="sm:col-span-3">
                        <label
                          htmlFor={`lang-name-${lang.id}`}
                          className="block text-xs font-semibold"
                        >
                          Language
                        </label>
                        <input
                          id={`lang-name-${lang.id}`}
                          type="text"
                          value={lang.name}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              personal: {
                                ...prev.personal,
                                languages: prev.personal.languages.map((item) =>
                                  item.id === lang.id ? { ...item, name: e.target.value } : item,
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-3 min-h-[44px] text-sm"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label
                          htmlFor={`lang-level-${lang.id}`}
                          className="block text-xs font-semibold"
                        >
                          Proficiency Level
                        </label>
                        <input
                          id={`lang-level-${lang.id}`}
                          type="text"
                          value={lang.level ?? ''}
                          placeholder="e.g. Native, Fluent"
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              personal: {
                                ...prev.personal,
                                languages: prev.personal.languages.map((item) =>
                                  item.id === lang.id ? { ...item, level: e.target.value } : item,
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-3 min-h-[44px] text-sm"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label
                          htmlFor={`lang-ctx-${lang.id}`}
                          className="block text-xs font-semibold"
                        >
                          Usage Context
                        </label>
                        <input
                          id={`lang-ctx-${lang.id}`}
                          type="text"
                          value={lang.context}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              personal: {
                                ...prev.personal,
                                languages: prev.personal.languages.map((item) =>
                                  item.id === lang.id ? { ...item, context: e.target.value } : item,
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-3 min-h-[44px] text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((prev) => ({
                              ...prev,
                              personal: {
                                ...prev.personal,
                                languages: prev.personal.languages.filter(
                                  (item) => item.id !== lang.id,
                                ),
                              },
                            }))
                          }
                          className="w-full rounded-xl border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] text-xs font-bold min-h-[44px]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom-Right Card: How I Work With Teams */}
                <div className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display font-bold text-sm uppercase tracking-[0.08em] text-[#476208]">
                      Bottom-Right Card: How I Work With Teams
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          personal: {
                            ...prev.personal,
                            workStyleItems: [
                              ...prev.personal.workStyleItems,
                              {
                                id: `ws-${Date.now()}`,
                                title: 'New Working Principle',
                                description: 'Short explanation of how you work with teams.',
                              },
                            ],
                          },
                        }))
                      }
                      className="rounded-full bg-[#DEF4B4] hover:bg-[#BFF16A] text-[#1A1F25] text-xs font-bold px-4 min-h-[44px]"
                    >
                      Add Item
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="teamwork-cat-label" className="block text-xs font-semibold">
                        Card Category Label
                      </label>
                      <input
                        id="teamwork-cat-label"
                        type="text"
                        value={draft.personal.teamworkCategoryLabel}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, teamworkCategoryLabel: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="teamwork-heading" className="block text-xs font-semibold">
                        Card Heading
                      </label>
                      <input
                        id="teamwork-heading"
                        type="text"
                        value={draft.personal.teamworkHeading}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, teamworkHeading: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    {draft.personal.workStyleItems.map((wsItem, wsIdx) => (
                      <div
                        key={wsItem.id}
                        className="rounded-2xl bg-white border border-[#DCDDCC] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-display font-bold uppercase tracking-[0.08em] text-[#476208]">
                            Item #{wsIdx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((prev) => ({
                                ...prev,
                                personal: {
                                  ...prev.personal,
                                  workStyleItems: prev.personal.workStyleItems.filter(
                                    (entry) => entry.id !== wsItem.id,
                                  ),
                                },
                              }))
                            }
                            className="rounded-lg border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] text-xs font-bold px-3 min-h-[44px]"
                          >
                            Remove
                          </button>
                        </div>

                        <div>
                          <label
                            htmlFor={`ws-title-${wsItem.id}`}
                            className="block text-xs font-semibold"
                          >
                            Title (Bold)
                          </label>
                          <input
                            id={`ws-title-${wsItem.id}`}
                            type="text"
                            value={wsItem.title}
                            placeholder="e.g. Structured pre-event checklists"
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                personal: {
                                  ...prev.personal,
                                  workStyleItems: prev.personal.workStyleItems.map((entry) =>
                                    entry.id === wsItem.id
                                      ? { ...entry, title: e.target.value }
                                      : entry,
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-3.5 min-h-[44px] text-sm font-semibold"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`ws-desc-${wsItem.id}`}
                            className="block text-xs font-semibold"
                          >
                            Description (press Enter for manual line breaks)
                          </label>
                          <textarea
                            id={`ws-desc-${wsItem.id}`}
                            rows={3}
                            value={wsItem.description}
                            placeholder="Write description lines here..."
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                personal: {
                                  ...prev.personal,
                                  workStyleItems: prev.personal.workStyleItems.map((entry) =>
                                    entry.id === wsItem.id
                                      ? { ...entry, description: e.target.value }
                                      : entry,
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] p-3 text-sm"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'education' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h1 className="font-display font-extrabold text-2xl text-[#1A1F25]">
                    Education Entries ({draft.education.items.length})
                  </h1>
                  <button
                    type="button"
                    onClick={handleAddEducation}
                    className="rounded-full bg-[#BFF16A] hover:bg-[#ACE44E] text-[#1A1F25] font-display font-bold text-xs px-5 min-h-[44px]"
                  >
                    Add Education
                  </button>
                </div>

                <div className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5 space-y-4">
                  <h2 className="font-display font-bold text-sm uppercase tracking-[0.08em] text-[#476208]">
                    Section Copy
                  </h2>

                  <div>
                    <label htmlFor="edu-sec-label" className="block text-xs font-semibold">
                      Section Label
                    </label>
                    <input
                      id="edu-sec-label"
                      type="text"
                      value={draft.education.sectionLabel}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          education: { ...prev.education, sectionLabel: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="edu-sec-heading" className="block text-xs font-semibold">
                      Section Heading (press Enter for manual line breaks)
                    </label>
                    <textarea
                      id="edu-sec-heading"
                      rows={3}
                      value={draft.education.heading}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          education: { ...prev.education, heading: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="edu-sec-intro" className="block text-xs font-semibold">
                      Section Description (press Enter for manual line breaks)
                    </label>
                    <textarea
                      id="edu-sec-intro"
                      rows={3}
                      value={draft.education.intro}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          education: { ...prev.education, intro: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                    />
                  </div>
                </div>

                {draft.education.items.map((edu, index) => (
                  <div
                    key={edu.id}
                    className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-display font-bold uppercase tracking-[0.08em] text-[#476208]">
                        Education #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            education: {
                              ...prev.education,
                              items: prev.education.items.filter((item) => item.id !== edu.id),
                            },
                          }))
                        }
                        className="rounded-lg border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] text-xs font-bold px-3 min-h-[44px]"
                      >
                        Delete
                      </button>
                    </div>

                    <div className="rounded-xl bg-white border border-[#DCDDCC] p-3.5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
                        {(() => {
                          const isDarkEduCard = edu.status !== 'Current';
                          const eduLogoFrame = resolveLogoFrameClasses(edu.logoStyle, {
                            context: 'education',
                            isDarkCard: isDarkEduCard,
                            previewInCms: true,
                          });
                          return (
                            <div
                              className={`inline-flex items-center justify-center rounded-2xl p-2 shrink-0 ${
                                isDarkEduCard
                                  ? 'bg-[#16241C]'
                                  : 'bg-[#FAF9F2] border border-[#E2E4D7]'
                              }`}
                            >
                              {edu.logo?.trim() ? (
                                <div className={eduLogoFrame.containerClass}>
                                  <img
                                    src={edu.logo}
                                    alt={`${edu.institution || 'University'} logo preview`}
                                    className={eduLogoFrame.mediaClass}
                                    style={eduLogoFrame.mediaStyle}
                                  />
                                </div>
                              ) : (
                                <div className="w-13 h-13 rounded-xl border border-dashed border-[#CFD2BF] flex items-center justify-center px-1">
                                  <span
                                    className={`text-[10px] font-bold uppercase text-center leading-tight ${
                                      isDarkEduCard ? 'text-[#C8D4CC]' : 'text-[#505C55]'
                                    }`}
                                  >
                                    No logo
                                  </span>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                        <div className="flex-1 min-w-0">
                          <label htmlFor={`edu-logo-${edu.id}`} className="block text-xs font-semibold">
                            University Logo (shown on the left of Institution Name, optional)
                          </label>
                          <div className="mt-1 flex flex-wrap sm:flex-nowrap gap-2">
                            <input
                              id={`edu-logo-${edu.id}`}
                              type="text"
                              value={edu.logo ?? ''}
                              placeholder="/images/logos/binus.png or upload PNG/WebP"
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  education: {
                                    ...prev.education,
                                    items: prev.education.items.map((item) =>
                                      item.id === edu.id ? { ...item, logo: e.target.value } : item,
                                    ),
                                  },
                                }))
                              }
                              className="flex-1 min-w-[180px] rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-3.5 min-h-[44px] text-sm"
                            />
                            <label className="inline-flex items-center justify-center rounded-xl bg-[#ECECE0] hover:bg-[#DFE0D0] px-4 min-h-[44px] text-xs font-bold text-[#1A1F25] focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-[#476208]">
                              <span>
                                {uploadingField === `edu-logo:${edu.id}` ? 'Loading...' : 'Upload'}
                              </span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(e) => {
                                  void handleUploadPhoto(`edu-logo:${edu.id}`, e.target.files?.[0]);
                                  e.currentTarget.value = '';
                                }}
                              />
                            </label>
                            {edu.logo?.trim() && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    education: {
                                      ...prev.education,
                                      items: prev.education.items.map((item) =>
                                        item.id === edu.id ? { ...item, logo: '' } : item,
                                      ),
                                    },
                                  }))
                                }
                                className="rounded-xl border border-[#CFD2BF] bg-white hover:bg-[#ECECE0] px-3.5 min-h-[44px] text-xs font-bold text-[#1A1F25]"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      <LogoDisplayControls
                        idPrefix={`edu-style-${edu.id}`}
                        context="education"
                        value={edu.logoStyle}
                        onChange={(nextStyle) =>
                          updateDraft((prev) => ({
                            ...prev,
                            education: {
                              ...prev.education,
                              items: prev.education.items.map((item) =>
                                item.id === edu.id ? { ...item, logoStyle: nextStyle } : item,
                              ),
                            },
                          }))
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label htmlFor={`edu-inst-${edu.id}`} className="block text-xs font-semibold">
                          Institution
                        </label>
                        <input
                          id={`edu-inst-${edu.id}`}
                          type="text"
                          value={edu.institution}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              education: {
                                ...prev.education,
                                items: prev.education.items.map((item) =>
                                  item.id === edu.id
                                    ? { ...item, institution: e.target.value }
                                    : item,
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor={`edu-deg-${edu.id}`} className="block text-xs font-semibold">
                          Degree / Program
                        </label>
                        <input
                          id={`edu-deg-${edu.id}`}
                          type="text"
                          value={edu.degree}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              education: {
                                ...prev.education,
                                items: prev.education.items.map((item) =>
                                  item.id === edu.id ? { ...item, degree: e.target.value } : item,
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor={`edu-fac-${edu.id}`} className="block text-xs font-semibold">
                          Faculty / Department
                        </label>
                        <input
                          id={`edu-fac-${edu.id}`}
                          type="text"
                          value={edu.faculty}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              education: {
                                ...prev.education,
                                items: prev.education.items.map((item) =>
                                  item.id === edu.id ? { ...item, faculty: e.target.value } : item,
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor={`edu-per-${edu.id}`} className="block text-xs font-semibold">
                          Period
                        </label>
                        <input
                          id={`edu-per-${edu.id}`}
                          type="text"
                          value={edu.period}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              education: {
                                ...prev.education,
                                items: prev.education.items.map((item) =>
                                  item.id === edu.id ? { ...item, period: e.target.value } : item,
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor={`edu-hi-${edu.id}`} className="block text-xs font-semibold">
                          Academic Milestone
                        </label>
                        <input
                          id={`edu-hi-${edu.id}`}
                          type="text"
                          value={edu.highlight}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              education: {
                                ...prev.education,
                                items: prev.education.items.map((item) =>
                                  item.id === edu.id
                                    ? { ...item, highlight: e.target.value }
                                    : item,
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor={`edu-st-${edu.id}`} className="block text-xs font-semibold">
                          Status
                        </label>
                        <select
                          id={`edu-st-${edu.id}`}
                          value={edu.status}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              education: {
                                ...prev.education,
                                items: prev.education.items.map((item) =>
                                  item.id === edu.id
                                    ? { ...item, status: e.target.value as 'Current' | 'Completed' }
                                    : item,
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                        >
                          <option value="Current">Current</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor={`edu-sum-${edu.id}`} className="block text-xs font-semibold">
                        Summary
                      </label>
                      <textarea
                        id={`edu-sum-${edu.id}`}
                        rows={2}
                        value={edu.summary}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            education: {
                              ...prev.education,
                              items: prev.education.items.map((item) =>
                                item.id === edu.id ? { ...item, summary: e.target.value } : item,
                              ),
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display font-extrabold text-2xl text-[#1A1F25]">
                    Experience &amp; Categories ({draft.experience.items.length})
                  </h1>
                  <p className="mt-1 text-sm text-[#47524C]">
                    Manage section copy, create or rename experience categories, filter by category,
                    and add roles directly into the active category.
                  </p>
                </div>

                {/* Section copy, progression banner & group headings */}
                <div className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5 space-y-4">
                  <h2 className="font-display font-bold text-sm uppercase tracking-[0.08em] text-[#476208]">
                    Section Copy &amp; Group Labels
                  </h2>

                  <div>
                    <label htmlFor="exp-sec-label" className="block text-xs font-semibold">
                      Section Label
                    </label>
                    <input
                      id="exp-sec-label"
                      type="text"
                      value={draft.experience.sectionLabel}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          experience: { ...prev.experience, sectionLabel: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="exp-sec-heading" className="block text-xs font-semibold">
                      Section Heading (press Enter for manual line breaks)
                    </label>
                    <textarea
                      id="exp-sec-heading"
                      rows={3}
                      value={draft.experience.heading}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          experience: { ...prev.experience, heading: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="exp-sec-intro" className="block text-xs font-semibold">
                      Section Description (press Enter for manual line breaks)
                    </label>
                    <textarea
                      id="exp-sec-intro"
                      rows={3}
                      value={draft.experience.intro}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          experience: { ...prev.experience, intro: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="exp-supporting-heading" className="block text-xs font-semibold">
                      Supporting Roles Subheading (leave blank to hide)
                    </label>
                    <input
                      id="exp-supporting-heading"
                      type="text"
                      value={draft.experience.supportingHeading}
                      placeholder="e.g. Industry Exchanges, Speaking & Event Committees"
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          experience: { ...prev.experience, supportingHeading: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm placeholder:text-[#66706A]"
                    />
                  </div>

                  <div className="pt-3 border-t border-[#DCDDCC] space-y-3">
                    <label className="inline-flex items-center gap-2.5 min-h-[44px] text-sm font-semibold text-[#1A1F25]">
                      <input
                        type="checkbox"
                        checked={draft.experience.progressionEnabled}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            experience: {
                              ...prev.experience,
                              progressionEnabled: e.target.checked,
                            },
                          }))
                        }
                        className="w-4 h-4 accent-[#476208]"
                      />
                      <span>Show Career Progression Banner above Featured Roles</span>
                    </label>

                    {draft.experience.progressionEnabled && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label htmlFor="exp-prog-label" className="block text-xs font-semibold">
                            Banner Prefix Label
                          </label>
                          <input
                            id="exp-prog-label"
                            type="text"
                            value={draft.experience.progressionLabel}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                experience: {
                                  ...prev.experience,
                                  progressionLabel: e.target.value,
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3 min-h-[44px] text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="exp-prog-from" className="block text-xs font-semibold">
                            Starting Role (Left)
                          </label>
                          <input
                            id="exp-prog-from"
                            type="text"
                            value={draft.experience.progressionFrom}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                experience: {
                                  ...prev.experience,
                                  progressionFrom: e.target.value,
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3 min-h-[44px] text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="exp-prog-to" className="block text-xs font-semibold">
                            Next Role (Right)
                          </label>
                          <input
                            id="exp-prog-to"
                            type="text"
                            value={draft.experience.progressionTo}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                experience: {
                                  ...prev.experience,
                                  progressionTo: e.target.value,
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3 min-h-[44px] text-sm"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Experience Categories Manager */}
                <div className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5 space-y-4">
                  <div>
                    <h2 className="font-display font-bold text-sm uppercase tracking-[0.08em] text-[#476208]">
                      Manage Filter Categories ({draft.experience.categories.length})
                    </h2>
                    <p className="mt-1 text-xs text-[#47524C]">
                      Categories here control the filter buttons on the main Experience section.
                      Renaming a category updates all roles inside it automatically.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <label htmlFor="new-exp-category" className="sr-only">
                      New category name
                    </label>
                    <input
                      id="new-exp-category"
                      type="text"
                      value={newCategoryName}
                      placeholder="Add new category (e.g. Marketing & Content)"
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddExperienceCategory();
                        }
                      }}
                      className="flex-1 min-w-[220px] rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm placeholder:text-[#66706A]"
                    />
                    <button
                      type="button"
                      onClick={handleAddExperienceCategory}
                      className="rounded-full bg-[#16241C] hover:bg-[#23382C] text-[#F5F5EB] font-display font-bold text-xs px-5 min-h-[44px]"
                    >
                      Add Category
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {draft.experience.categories.map((category, idx) => {
                      const roleCount = draft.experience.items.filter(
                        (item) => item.category === category,
                      ).length;
                      return (
                        <div
                          key={`cat-row-${idx}`}
                          className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 rounded-xl bg-white border border-[#DCDDCC] p-2.5"
                        >
                          <label htmlFor={`exp-cat-name-${idx}`} className="sr-only">
                            Category #{idx + 1} name
                          </label>
                          <input
                            id={`exp-cat-name-${idx}`}
                            type="text"
                            value={category}
                            onChange={(e) => handleRenameExperienceCategory(idx, e.target.value)}
                            className="flex-1 min-w-[180px] rounded-lg border border-[#CFD2BF] bg-[#FAF9F2] px-3 min-h-[44px] text-sm font-semibold text-[#1A1F25]"
                          />
                          <span className="rounded-full bg-[#ECECE0] px-3 py-1 text-xs font-bold text-[#47524C] whitespace-nowrap">
                            {roleCount} {roleCount === 1 ? 'role' : 'roles'}
                          </span>
                          <button
                            type="button"
                            disabled={draft.experience.categories.length <= 1}
                            onClick={() => handleDeleteExperienceCategory(idx)}
                            className="rounded-lg border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] disabled:opacity-40 text-xs font-bold px-3 min-h-[44px]"
                          >
                            Delete
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Per-Category Filter Tabs + Contextual Add Role button */}
                {(() => {
                  const categoryOptions = ['All', ...draft.experience.categories];
                  const activeTabFilter = categoryOptions.includes(expCategoryFilter)
                    ? expCategoryFilter
                    : 'All';
                  const visibleRoles =
                    activeTabFilter === 'All'
                      ? draft.experience.items
                      : draft.experience.items.filter((item) => item.category === activeTabFilter);

                  return (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <div
                          role="group"
                          aria-label="Filter experience roles in CMS by category"
                          className="flex flex-wrap gap-2"
                        >
                          {categoryOptions.map((option) => {
                            const isSelected = activeTabFilter === option;
                            const count =
                              option === 'All'
                                ? draft.experience.items.length
                                : draft.experience.items.filter((i) => i.category === option)
                                    .length;
                            return (
                              <button
                                key={option}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => setExpCategoryFilter(option)}
                                className={`inline-flex items-center gap-2 rounded-full px-4 min-h-[44px] text-xs sm:text-sm font-semibold border transition-colors ${
                                  isSelected
                                    ? 'bg-[#16241C] text-[#F5F5EB] border-[#16241C]'
                                    : 'bg-[#FAF9F2] text-[#1A1F25] border-[#CFD2BF] hover:bg-[#ECECE0]'
                                }`}
                              >
                                <span>{option}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                    isSelected
                                      ? 'bg-[#BFF16A] text-[#1A1F25]'
                                      : 'bg-[#ECECE0] text-[#47524C]'
                                  }`}
                                >
                                  {count}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={handleAddExperience}
                          className="rounded-full bg-[#BFF16A] hover:bg-[#ACE44E] text-[#1A1F25] font-display font-bold text-xs px-5 min-h-[44px]"
                        >
                          {activeTabFilter === 'All'
                            ? 'Add Role'
                            : `Add Role to ${activeTabFilter}`}
                        </button>
                      </div>

                      {visibleRoles.length === 0 ? (
                        <div className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-6 text-center text-sm text-[#47524C]">
                          No roles in "{activeTabFilter}" yet. Click{' '}
                          <span className="font-semibold text-[#1A1F25]">
                            Add Role to {activeTabFilter}
                          </span>{' '}
                          above to add one with starter example fields.
                        </div>
                      ) : (
                        visibleRoles.map((exp, index) => (
                          <div
                            key={exp.id}
                            className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5 space-y-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <span className="text-xs font-display font-bold uppercase tracking-[0.08em] text-[#476208]">
                                Role #{index + 1} · {exp.category}
                              </span>
                              <div className="flex items-center gap-3">
                                <label className="inline-flex items-center gap-2 min-h-[44px] text-xs font-semibold text-[#1A1F25]">
                                  <input
                                    type="checkbox"
                                    checked={exp.featured}
                                    onChange={(e) =>
                                      updateDraft((prev) => ({
                                        ...prev,
                                        experience: {
                                          ...prev.experience,
                                          items: prev.experience.items.map((item) =>
                                            item.id === exp.id
                                              ? { ...item, featured: e.target.checked }
                                              : item,
                                          ),
                                        },
                                      }))
                                    }
                                    className="w-4 h-4 accent-[#476208]"
                                  />
                                  <span>Featured spotlight</span>
                                </label>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      experience: {
                                        ...prev.experience,
                                        items: prev.experience.items.filter(
                                          (item) => item.id !== exp.id,
                                        ),
                                      },
                                    }))
                                  }
                                  className="rounded-lg border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] text-xs font-bold px-3 min-h-[44px]"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              <div>
                                <label
                                  htmlFor={`exp-role-${exp.id}`}
                                  className="block text-xs font-semibold"
                                >
                                  Role Title
                                </label>
                                <input
                                  id={`exp-role-${exp.id}`}
                                  type="text"
                                  value={exp.role}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      experience: {
                                        ...prev.experience,
                                        items: prev.experience.items.map((item) =>
                                          item.id === exp.id
                                            ? { ...item, role: e.target.value }
                                            : item,
                                        ),
                                      },
                                    }))
                                  }
                                  className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor={`exp-org-${exp.id}`}
                                  className="block text-xs font-semibold"
                                >
                                  Organization
                                </label>
                                <input
                                  id={`exp-org-${exp.id}`}
                                  type="text"
                                  value={exp.organization}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      experience: {
                                        ...prev.experience,
                                        items: prev.experience.items.map((item) =>
                                          item.id === exp.id
                                            ? { ...item, organization: e.target.value }
                                            : item,
                                        ),
                                      },
                                    }))
                                  }
                                  className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor={`exp-per-${exp.id}`}
                                  className="block text-xs font-semibold"
                                >
                                  Period
                                </label>
                                <input
                                  id={`exp-per-${exp.id}`}
                                  type="text"
                                  value={exp.period}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      experience: {
                                        ...prev.experience,
                                        items: prev.experience.items.map((item) =>
                                          item.id === exp.id
                                            ? { ...item, period: e.target.value }
                                            : item,
                                        ),
                                      },
                                    }))
                                  }
                                  className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor={`exp-loc-${exp.id}`}
                                  className="block text-xs font-semibold"
                                >
                                  Location
                                </label>
                                <input
                                  id={`exp-loc-${exp.id}`}
                                  type="text"
                                  value={exp.location}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      experience: {
                                        ...prev.experience,
                                        items: prev.experience.items.map((item) =>
                                          item.id === exp.id
                                            ? { ...item, location: e.target.value }
                                            : item,
                                        ),
                                      },
                                    }))
                                  }
                                  className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label
                                  htmlFor={`exp-cat-${exp.id}`}
                                  className="block text-xs font-semibold"
                                >
                                  Category
                                </label>
                                <select
                                  id={`exp-cat-${exp.id}`}
                                  value={exp.category}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      experience: {
                                        ...prev.experience,
                                        items: prev.experience.items.map((item) =>
                                          item.id === exp.id
                                            ? { ...item, category: e.target.value }
                                            : item,
                                        ),
                                      },
                                    }))
                                  }
                                  className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                                >
                                  {draft.experience.categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                      {cat}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor={`exp-sum-${exp.id}`}
                                className="block text-xs font-semibold"
                              >
                                One-Line Summary
                              </label>
                              <input
                                id={`exp-sum-${exp.id}`}
                                type="text"
                                value={exp.summary}
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    experience: {
                                      ...prev.experience,
                                      items: prev.experience.items.map((item) =>
                                        item.id === exp.id
                                          ? { ...item, summary: e.target.value }
                                          : item,
                                      ),
                                    },
                                  }))
                                }
                                className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor={`exp-resp-${exp.id}`}
                                className="block text-xs font-semibold"
                              >
                                Responsibilities (one bullet per line)
                              </label>
                              <textarea
                                id={`exp-resp-${exp.id}`}
                                rows={4}
                                value={exp.responsibilities.join('\n')}
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    experience: {
                                      ...prev.experience,
                                      items: prev.experience.items.map((item) =>
                                        item.id === exp.id
                                          ? {
                                              ...item,
                                              responsibilities: linesToArray(e.target.value),
                                            }
                                          : item,
                                      ),
                                    },
                                  }))
                                }
                                className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                              />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {activeTab === 'gallery' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="font-display font-extrabold text-2xl text-[#1A1F25]">
                      Gallery Slider ({draft.gallery.items.length})
                    </h1>
                    <p className="mt-1 text-sm text-[#47524C]">
                      Upload photos, edit slide titles and descriptions, or reorder slides below.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddGalleryItem}
                    className="rounded-full bg-[#BFF16A] hover:bg-[#ACE44E] text-[#1A1F25] font-display font-bold text-xs px-5 min-h-[44px]"
                  >
                    Add Photo Slide
                  </button>
                </div>

                <div className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5 space-y-4">
                  <h2 className="font-display font-bold text-sm uppercase tracking-[0.08em] text-[#476208]">
                    Section Copy
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="gal-sec-label" className="block text-xs font-semibold">
                        Section Label
                      </label>
                      <input
                        id="gal-sec-label"
                        type="text"
                        value={draft.gallery.sectionLabel}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            gallery: { ...prev.gallery, sectionLabel: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="gal-cta-label" className="block text-xs font-semibold">
                        Preview Button Label
                      </label>
                      <input
                        id="gal-cta-label"
                        type="text"
                        value={draft.gallery.ctaLabel}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            gallery: { ...prev.gallery, ctaLabel: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="gal-sec-heading" className="block text-xs font-semibold">
                      Section Heading (press Enter for manual line breaks)
                    </label>
                    <textarea
                      id="gal-sec-heading"
                      rows={2}
                      value={draft.gallery.heading}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          gallery: { ...prev.gallery, heading: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="gal-sec-intro" className="block text-xs font-semibold">
                      Section Description (press Enter for manual line breaks)
                    </label>
                    <textarea
                      id="gal-sec-intro"
                      rows={3}
                      value={draft.gallery.intro}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          gallery: { ...prev.gallery, intro: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm"
                    />
                  </div>
                </div>

                {draft.gallery.items.length === 0 ? (
                  <div className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-6 text-center text-sm text-[#47524C]">
                    No gallery photos yet. Click "Add Photo Slide" above to create one.
                  </div>
                ) : (
                  draft.gallery.items.map((item, index) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-display font-bold uppercase tracking-[0.08em] text-[#476208]">
                          Slide #{index + 1}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => handleMoveGalleryItem(index, -1)}
                            className="rounded-lg border border-[#CFD2BF] bg-white hover:bg-[#ECECE0] disabled:opacity-45 text-xs font-bold px-3 min-h-[44px]"
                          >
                            Move Up
                          </button>
                          <button
                            type="button"
                            disabled={index === draft.gallery.items.length - 1}
                            onClick={() => handleMoveGalleryItem(index, 1)}
                            className="rounded-lg border border-[#CFD2BF] bg-white hover:bg-[#ECECE0] disabled:opacity-45 text-xs font-bold px-3 min-h-[44px]"
                          >
                            Move Down
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((prev) => ({
                                ...prev,
                                gallery: {
                                  ...prev.gallery,
                                  items: prev.gallery.items.filter((g) => g.id !== item.id),
                                },
                              }))
                            }
                            className="rounded-lg border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] text-xs font-bold px-3 min-h-[44px]"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <div className="lg:col-span-5">
                          <GalleryFocusPicker
                            slideId={item.id}
                            image={item.image}
                            alt={item.alt || item.title || `Gallery slide ${index + 1}`}
                            focusX={item.focusX ?? 50}
                            focusY={item.focusY ?? 50}
                            onChange={(nextX, nextY) =>
                              updateDraft((prev) => ({
                                ...prev,
                                gallery: {
                                  ...prev.gallery,
                                  items: prev.gallery.items.map((g) =>
                                    g.id === item.id ? { ...g, focusX: nextX, focusY: nextY } : g,
                                  ),
                                },
                              }))
                            }
                          />
                        </div>

                        <div className="lg:col-span-7 space-y-3">
                          <div>
                            <label
                              htmlFor={`gal-img-${item.id}`}
                              className="block text-xs font-semibold"
                            >
                              Photo Path or URL
                            </label>
                            <div className="mt-1 flex gap-2">
                              <input
                                id={`gal-img-${item.id}`}
                                type="text"
                                value={item.image}
                                placeholder="Upload a photo or paste image path/URL"
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    gallery: {
                                      ...prev.gallery,
                                      items: prev.gallery.items.map((g) =>
                                        g.id === item.id ? { ...g, image: e.target.value } : g,
                                      ),
                                    },
                                  }))
                                }
                                className="flex-1 rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm placeholder:text-[#66706A]"
                              />
                              <label className="inline-flex items-center justify-center rounded-xl bg-[#ECECE0] hover:bg-[#DFE0D0] px-4 min-h-[44px] text-xs font-bold text-[#1A1F25] focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-[#476208]">
                                <span>
                                  {uploadingField === item.id ? 'Loading...' : 'Upload'}
                                </span>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  className="sr-only"
                                  onChange={(e) => {
                                    void handleUploadPhoto(item.id, e.target.files?.[0]);
                                    e.currentTarget.value = '';
                                  }}
                                />
                              </label>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label
                                htmlFor={`gal-tag-${item.id}`}
                                className="block text-xs font-semibold"
                              >
                                Category / Tag
                              </label>
                              <input
                                id={`gal-tag-${item.id}`}
                                type="text"
                                value={item.tag}
                                placeholder="e.g. Kuala Lumpur, Malaysia"
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    gallery: {
                                      ...prev.gallery,
                                      items: prev.gallery.items.map((g) =>
                                        g.id === item.id ? { ...g, tag: e.target.value } : g,
                                      ),
                                    },
                                  }))
                                }
                                className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm placeholder:text-[#66706A]"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`gal-title-${item.id}`}
                                className="block text-xs font-semibold"
                              >
                                Slide Title
                              </label>
                              <input
                                id={`gal-title-${item.id}`}
                                type="text"
                                value={item.title}
                                placeholder="Enter slide title"
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    gallery: {
                                      ...prev.gallery,
                                      items: prev.gallery.items.map((g) =>
                                        g.id === item.id ? { ...g, title: e.target.value } : g,
                                      ),
                                    },
                                  }))
                                }
                                className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm placeholder:text-[#66706A]"
                              />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor={`gal-desc-${item.id}`}
                              className="block text-xs font-semibold"
                            >
                              Full Description (Gallery card shows 2-line preview; full text and uncropped photo appear in View Full Photo)
                            </label>
                            <textarea
                              id={`gal-desc-${item.id}`}
                              rows={5}
                              value={item.description}
                              placeholder="Write the full description for this photo..."
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  gallery: {
                                    ...prev.gallery,
                                    items: prev.gallery.items.map((g) =>
                                      g.id === item.id
                                        ? { ...g, description: e.target.value }
                                        : g,
                                    ),
                                  },
                                }))
                              }
                              className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white p-3 text-sm placeholder:text-[#66706A]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`gal-alt-${item.id}`}
                              className="block text-xs font-semibold"
                            >
                              Image Alt Text (Accessibility)
                            </label>
                            <input
                              id={`gal-alt-${item.id}`}
                              type="text"
                              value={item.alt}
                              placeholder="Short description of what appears in the photo"
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  gallery: {
                                    ...prev.gallery,
                                    items: prev.gallery.items.map((g) =>
                                      g.id === item.id ? { ...g, alt: e.target.value } : g,
                                    ),
                                  },
                                }))
                              }
                              className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm placeholder:text-[#66706A]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'contact' && (
              <div className="space-y-6">
                <h1 className="font-display font-extrabold text-2xl text-[#1A1F25]">
                  Contact &amp; Social Profiles
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-email" className="block text-sm font-semibold">
                      Email Address
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={draft.contact.email}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          contact: { ...prev.contact, email: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-phone" className="block text-sm font-semibold">
                      Displayed Phone Number
                    </label>
                    <input
                      id="c-phone"
                      type="text"
                      value={draft.contact.phoneDisplay}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          contact: { ...prev.contact, phoneDisplay: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-wa" className="block text-sm font-semibold">
                      WhatsApp Digits (no + or spaces, e.g. 62822...)
                    </label>
                    <input
                      id="c-wa"
                      type="text"
                      value={draft.contact.whatsappNumber}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          contact: {
                            ...prev.contact,
                            whatsappNumber: e.target.value.replace(/[^0-9]/g, ''),
                          },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-loc" className="block text-sm font-semibold">
                      Location
                    </label>
                    <input
                      id="c-loc"
                      type="text"
                      value={draft.contact.location}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          contact: { ...prev.contact, location: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-ig-handle" className="block text-sm font-semibold">
                      Instagram Handle
                    </label>
                    <input
                      id="c-ig-handle"
                      type="text"
                      value={draft.contact.instagramHandle}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          contact: { ...prev.contact, instagramHandle: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-ig-url" className="block text-sm font-semibold">
                      Instagram URL
                    </label>
                    <input
                      id="c-ig-url"
                      type="url"
                      value={draft.contact.instagramUrl}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          contact: { ...prev.contact, instagramUrl: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-linkedin-handle" className="block text-sm font-semibold">
                      LinkedIn Username / Handle
                    </label>
                    <input
                      id="c-linkedin-handle"
                      type="text"
                      value={draft.contact.linkedinHandle}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          contact: { ...prev.contact, linkedinHandle: e.target.value },
                        }))
                      }
                      placeholder="mahlizalahwa"
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-linkedin" className="block text-sm font-semibold">
                      LinkedIn Profile URL
                    </label>
                    <input
                      id="c-linkedin"
                      type="url"
                      value={draft.contact.linkedinUrl}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          contact: { ...prev.contact, linkedinUrl: e.target.value },
                        }))
                      }
                      placeholder="https://www.linkedin.com/in/mahlizalahwa"
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'publish' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display font-extrabold text-2xl text-[#1A1F25]">
                    Publish, Export &amp; Backup
                  </h1>
                  <p className="mt-1 text-sm leading-relaxed text-[#47524C]">
                    All website content lives in a single JSON schema (
                    <code className="font-mono text-xs bg-[#ECECE0] px-1.5 py-0.5 rounded">
                      public/content.json
                    </code>
                    ). In local development, clicking Save Changes writes straight to that file. On
                    static hosting (Vercel, Netlify, GitHub Pages), export{' '}
                    <code className="font-mono text-xs bg-[#ECECE0] px-1.5 py-0.5 rounded">
                      content.json
                    </code>{' '}
                    and commit it to publish globally.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5">
                    <h2 className="font-display font-bold text-base text-[#1A1F25]">
                      Export JSON Backup
                    </h2>
                    <p className="mt-1.5 text-sm text-[#47524C]">
                      Download the current CMS state as{' '}
                      <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded">
                        content.json
                      </code>{' '}
                      to back up or replace{' '}
                      <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded">
                        public/content.json
                      </code>
                      .
                    </p>
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="mt-4 rounded-full bg-[#16241C] hover:bg-[#22362B] text-[#F5F5EB] font-display font-bold text-xs px-5 min-h-[44px]"
                    >
                      Download content.json
                    </button>
                  </div>

                  <div className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-5">
                    <h2 className="font-display font-bold text-base text-[#1A1F25]">
                      Import JSON File
                    </h2>
                    <p className="mt-1.5 text-sm text-[#47524C]">
                      Load a previously exported{' '}
                      <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded">
                        content.json
                      </code>{' '}
                      file into the editor.
                    </p>
                    <input
                      ref={importInputRef}
                      type="file"
                      accept="application/json"
                      className="sr-only"
                      onChange={(e) => {
                        void handleImportJson(e.target.files?.[0]);
                        e.currentTarget.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => importInputRef.current?.click()}
                      className="mt-4 rounded-full border border-[#16241C] bg-white hover:bg-[#ECECE0] text-[#1A1F25] font-display font-bold text-xs px-5 min-h-[44px]"
                    >
                      Choose JSON File
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E6E7D9] flex flex-wrap items-center gap-3">
                  {hasLocalDraft && (
                    <button
                      type="button"
                      onClick={() => {
                        void resetToPublished();
                        setFeedback({
                          kind: 'success',
                          text: 'Cleared browser draft and reloaded published public/content.json.',
                        });
                      }}
                      className="rounded-full border border-[#CFD2BF] bg-white hover:bg-[#F5F5EB] text-[#1A1F25] text-xs font-bold px-5 min-h-[44px]"
                    >
                      Discard Browser Draft
                    </button>
                  )}

                  {confirmRestore ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#9E2A2B] bg-[#FFF5F5] px-4 py-2">
                      <span className="text-xs font-semibold text-[#9E2A2B]">
                        Replace all edits with original defaults?
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          setConfirmRestore(false);
                          const res = await restoreFactoryDefault();
                          if (res.unauthorized) {
                            setPasscodeError(res.message);
                            return;
                          }
                          setFeedback({
                            kind: res.ok ? 'success' : 'error',
                            text: res.ok
                              ? 'Restored original portfolio content defaults.'
                              : res.message,
                          });
                        }}
                        className="rounded-full bg-[#9E2A2B] hover:bg-[#7E2021] text-white text-xs font-bold px-4 min-h-[44px]"
                      >
                        Confirm Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRestore(false)}
                        className="rounded-full border border-[#CFD2BF] bg-white hover:bg-[#F5F5EB] text-[#1A1F25] text-xs font-bold px-4 min-h-[44px]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmRestore(true)}
                      className="rounded-full border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] text-xs font-bold px-5 min-h-[44px]"
                    >
                      Restore Original Defaults
                    </button>
                  )}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
