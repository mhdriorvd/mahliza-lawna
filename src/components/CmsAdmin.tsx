import { useEffect, useRef, useState } from 'react';
import { useCms } from '../context/CmsContext';
import type {
  EducationItem,
  ExperienceItem,
  GalleryItem,
  PortfolioContent,
} from '../types/cms';
import {
  ArrowUpRightIcon,
  CheckIcon,
  CloseIcon,
  PORTFOLIO_ICON_OPTIONS,
  PortfolioIcon,
} from './Icons';

interface CmsAdminProps {
  onExit: () => void;
}

type AdminTab =
  | 'general'
  | 'hero'
  | 'personal'
  | 'education'
  | 'experience'
  | 'gallery'
  | 'contact'
  | 'publish';

const ADMIN_TABS: { id: AdminTab; label: string }[] = [
  { id: 'general', label: 'General & CV Link' },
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
    saveContent,
    resetToPublished,
    restoreFactoryDefault,
    uploadImage,
  } = useCms();

  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState<string | null>(null);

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
  }, [content]);

  const updateDraft = (updater: (prev: PortfolioContent) => PortfolioContent) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
    setFeedback(null);
  };

  const handleUnlock = (event: React.FormEvent) => {
    event.preventDefault();
    const expected = content.meta.cmsPasscode || 'mahliza2026';
    if (passcodeInput.trim() === expected) {
      setUnlocked(true);
      setPasscodeError(null);
      try {
        window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
      } catch {
        // Ignore private-browsing storage restrictions.
      }
    } else {
      setPasscodeError('Incorrect passcode. Check the default passcode or your saved setting.');
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    setPasscodeInput('');
    try {
      window.sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const handleSave = async () => {
    const cvUrl = draft.meta.cvDriveUrl.trim();
    if (cvUrl && !/^https?:\/\/.+/i.test(cvUrl)) {
      setActiveTab('general');
      setFeedback({
        kind: 'error',
        text: 'Google Drive CV URL must start with https:// or be left empty.',
      });
      return;
    }

    const linkedinUrl = draft.contact.linkedinUrl.trim();
    if (linkedinUrl && !/^https?:\/\/.+/i.test(linkedinUrl)) {
      setActiveTab('contact');
      setFeedback({
        kind: 'error',
        text: 'LinkedIn URL must start with https:// or be left empty.',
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
      (item) => !item.image.trim() || !item.title.trim(),
    );
    if (incompleteSlideIndex !== -1) {
      setActiveTab('gallery');
      setFeedback({
        kind: 'error',
        text: `Gallery Slide #${incompleteSlideIndex + 1} needs a photo and a slide title before saving, or delete the empty slide.`,
      });
      return;
    }

    setSaving(true);
    const result = await saveContent(draft);
    setSaving(false);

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
      return {
        ...prev,
        gallery: {
          ...prev.gallery,
          items: prev.gallery.items.map((item) =>
            item.id === target ? { ...item, image: res.url! } : item,
          ),
        },
      };
    });
    setFeedback({
      kind: 'success',
      text: 'Photo loaded into draft. Click Save Changes to apply it.',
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
      const parsed = JSON.parse(text) as Partial<PortfolioContent>;
      if (!parsed.meta || !parsed.hero || !parsed.experience || !parsed.education) {
        setFeedback({
          kind: 'error',
          text: 'Imported file is not a valid portfolio content.json structure.',
        });
        return;
      }
      setDraft(parsed as PortfolioContent);
      setDirty(true);
      setFeedback({
        kind: 'success',
        text: 'Imported JSON into editor. Review your changes and click Save Changes.',
      });
    } catch {
      setFeedback({ kind: 'error', text: 'Could not parse JSON file.' });
    }
  };

  const handleAddEducation = () => {
    const nextItem: EducationItem = {
      id: `edu-${Date.now()}`,
      institution: 'Institution Name',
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
      <div className="min-h-screen bg-[#F5F5EB] text-[#1A1F25] flex items-center justify-center p-5">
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
            Enter the local editor passcode to manage hero copy, Google Drive CV link, education,
            experience, and contact details. This is a browser-side editor lock for owner
            convenience.
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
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
              className="w-full rounded-full bg-[#BFF16A] hover:bg-[#ACE44E] text-[#1A1F25] font-display font-bold text-sm min-h-[48px] transition-colors"
            >
              Open CMS Editor
            </button>
          </form>

          <p className="mt-5 text-xs text-[#505C55]">
            Default initial passcode: <code className="font-mono font-bold">mahliza2026</code>{' '}
            (changeable inside General &amp; CV Link settings).
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5EB] text-[#1A1F25]">
      {/* Top CMS bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#DCDDCC]">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center rounded-lg bg-[#16241C] text-[#BFF16A] font-display font-bold text-xs px-3 py-1.5">
              Portfolio CMS
            </span>
            <span className="text-xs sm:text-sm font-medium text-[#47524C]">
              {devApiWritable
                ? 'Local dev mode: saves directly to public/content.json'
                : 'Static preview mode: saves to browser draft + JSON export'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {dirty && (
              <span className="rounded-full bg-[#DEF4B4] px-3 py-1 text-xs font-bold text-[#1A1F25]">
                Unsaved edits
              </span>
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
              onClick={handleLock}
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
            className={`mb-6 flex items-start justify-between gap-3 rounded-2xl px-5 py-4 text-sm font-semibold border ${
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
              className="p-1 text-current"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Section navigation shell */}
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
                      <span className="hidden lg:inline-block w-2 h-2 rounded-full bg-[#BFF16A]" />
                    )}
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Main editor panel */}
          <main className="lg:col-span-9 rounded-3xl bg-white border border-[#DCDDCC] p-5 sm:p-8">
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
                    {draft.meta.cvDriveUrl.trim() && (
                      <div className="flex items-end">
                        <a
                          href={draft.meta.cvDriveUrl}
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
                    <input
                      id="cms-new-passcode"
                      type="text"
                      value={draft.meta.cmsPasscode}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          meta: { ...prev.meta, cmsPasscode: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] px-4 min-h-[46px] text-sm"
                    />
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
                      <label className="inline-flex items-center justify-center rounded-xl bg-[#ECECE0] hover:bg-[#DFE0D0] px-4 min-h-[46px] text-xs font-bold text-[#1A1F25]">
                        <span>{uploadingField === 'hero' ? 'Loading...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={(e) => void handleUploadPhoto('hero', e.target.files?.[0])}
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
                      <div>
                        <p className="block text-xs font-semibold text-[#1A1F25]">
                          Card Icon (Theme-Matched Set)
                        </p>
                        <div
                          role="group"
                          aria-label={`Choose icon for hero card ${index + 1}`}
                          className="mt-2 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2"
                        >
                          {PORTFOLIO_ICON_OPTIONS.map((option) => {
                            const isSelected = card.icon === option.id;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    hero: {
                                      ...prev.hero,
                                      cards: prev.hero.cards.map((c) =>
                                        c.id === card.id ? { ...c, icon: option.id } : c,
                                      ),
                                    },
                                  }))
                                }
                                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 min-h-[68px] text-center transition-colors ${
                                  isSelected
                                    ? 'border-[#16241C] bg-[#DEF4B4] text-[#1A1F25]'
                                    : 'border-[#D8DAC8] bg-white hover:bg-[#FAF9F2] text-[#47524C]'
                                }`}
                              >
                                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#CDF382] text-[#1A1F25]">
                                  <PortfolioIcon name={option.id} className="w-4 h-4" />
                                </span>
                                <span className="text-[11px] font-semibold leading-tight text-[#1A1F25]">
                                  {option.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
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
                <h1 className="font-display font-extrabold text-2xl text-[#1A1F25]">
                  Personal Profile, Languages &amp; Skills
                </h1>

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
                        personal: { ...prev.personal, paragraphs: linesToArray(e.target.value) },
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
                    <label className="inline-flex items-center justify-center rounded-xl bg-[#ECECE0] hover:bg-[#DFE0D0] px-4 min-h-[46px] text-xs font-bold text-[#1A1F25]">
                      <span>{uploadingField === 'about' ? 'Loading...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => void handleUploadPhoto('about', e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="personal-focus" className="block text-sm font-semibold">
                      Target Areas (one per line)
                    </label>
                    <textarea
                      id="personal-focus"
                      rows={5}
                      value={draft.personal.careerFocus.join('\n')}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          personal: {
                            ...prev.personal,
                            careerFocus: linesToArray(e.target.value),
                          },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="personal-tools" className="block text-sm font-semibold">
                      Software Tools (one per line)
                    </label>
                    <textarea
                      id="personal-tools"
                      rows={5}
                      value={draft.personal.softwareTools.join('\n')}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          personal: {
                            ...prev.personal,
                            softwareTools: linesToArray(e.target.value),
                          },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="personal-skills" className="block text-sm font-semibold">
                      Core Competencies (one per line)
                    </label>
                    <textarea
                      id="personal-skills"
                      rows={5}
                      value={draft.personal.coreCompetencies.join('\n')}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          personal: {
                            ...prev.personal,
                            coreCompetencies: linesToArray(e.target.value),
                          },
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] bg-[#FAF9F2] p-3 text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E6E7D9] space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display font-bold text-lg text-[#1A1F25]">Languages</h2>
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
                                context: 'Context of use.',
                              },
                            ],
                          },
                        }))
                      }
                      className="rounded-full bg-[#DEF4B4] hover:bg-[#BFF16A] text-[#1A1F25] text-xs font-bold px-4 min-h-[40px]"
                    >
                      Add Language
                    </button>
                  </div>

                  {draft.personal.languages.map((lang) => (
                    <div
                      key={lang.id}
                      className="rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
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
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3 min-h-[44px] text-sm"
                        />
                      </div>
                      <div className="sm:col-span-7">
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
                          className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3 min-h-[44px] text-sm"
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
                        className="rounded-lg border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] text-xs font-bold px-3 min-h-[38px]"
                      >
                        Delete
                      </button>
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
                          Milestone (e.g. GPA 3.81 / 4.00)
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                        Section Heading
                      </label>
                      <input
                        id="exp-sec-heading"
                        type="text"
                        value={draft.experience.heading}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            experience: { ...prev.experience, heading: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#CFD2BF] bg-white px-3.5 min-h-[44px] text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="exp-sec-intro" className="block text-xs font-semibold">
                      Section Intro
                    </label>
                    <textarea
                      id="exp-sec-intro"
                      rows={2}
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
                    <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#1A1F25]">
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
                            className="flex-1 min-w-[180px] rounded-lg border border-[#CFD2BF] bg-[#FAF9F2] px-3 min-h-[40px] text-sm font-semibold text-[#1A1F25]"
                          />
                          <span className="rounded-full bg-[#ECECE0] px-3 py-1 text-xs font-bold text-[#47524C] whitespace-nowrap">
                            {roleCount} {roleCount === 1 ? 'role' : 'roles'}
                          </span>
                          <button
                            type="button"
                            disabled={draft.experience.categories.length <= 1}
                            onClick={() => handleDeleteExperienceCategory(idx)}
                            className="rounded-lg border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] disabled:opacity-40 text-xs font-bold px-3 min-h-[40px]"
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
                          role="tablist"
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
                                role="tab"
                                aria-selected={isSelected}
                                onClick={() => setExpCategoryFilter(option)}
                                className={`inline-flex items-center gap-2 rounded-full px-4 min-h-[42px] text-xs sm:text-sm font-semibold border transition-colors ${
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
                                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1F25]">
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
                                  className="rounded-lg border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] text-xs font-bold px-3 min-h-[38px]"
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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl bg-[#F5F5EB] border border-[#DCDDCC] p-4">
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
                    <label htmlFor="gal-sec-heading" className="block text-xs font-semibold">
                      Section Heading
                    </label>
                    <input
                      id="gal-sec-heading"
                      type="text"
                      value={draft.gallery.heading}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          gallery: { ...prev.gallery, heading: e.target.value },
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
                            className="rounded-lg border border-[#CFD2BF] bg-white hover:bg-[#ECECE0] disabled:opacity-45 text-xs font-bold px-3 min-h-[38px]"
                          >
                            Move Up
                          </button>
                          <button
                            type="button"
                            disabled={index === draft.gallery.items.length - 1}
                            onClick={() => handleMoveGalleryItem(index, 1)}
                            className="rounded-lg border border-[#CFD2BF] bg-white hover:bg-[#ECECE0] disabled:opacity-45 text-xs font-bold px-3 min-h-[38px]"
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
                            className="rounded-lg border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] text-xs font-bold px-3 min-h-[38px]"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                        <div className="sm:col-span-3">
                          {item.image.trim() ? (
                            <div className="overflow-hidden rounded-2xl bg-[#1C3325] aspect-[9/14] max-w-[140px]">
                              <img
                                src={item.image}
                                alt={item.alt || item.title || `Gallery slide ${index + 1}`}
                                width={280}
                                height={440}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="rounded-2xl border-2 border-dashed border-[#C7CBB7] bg-[#ECECE0] aspect-[9/14] max-w-[140px] flex flex-col items-center justify-center p-3 text-center">
                              <span className="text-xs font-display font-bold text-[#47524C]">
                                No photo yet
                              </span>
                              <span className="mt-1 text-[11px] text-[#505C55]">
                                Upload or paste URL
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="sm:col-span-9 space-y-3">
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
                              <label className="inline-flex items-center justify-center rounded-xl bg-[#ECECE0] hover:bg-[#DFE0D0] px-4 min-h-[44px] text-xs font-bold text-[#1A1F25]">
                                <span>
                                  {uploadingField === item.id ? 'Loading...' : 'Upload'}
                                </span>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  className="sr-only"
                                  onChange={(e) =>
                                    void handleUploadPhoto(item.id, e.target.files?.[0])
                                  }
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
                              Full Description (Gallery card shows 3-line preview with ...; full text appears in View Full Photo)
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
                  <div className="sm:col-span-2">
                    <label htmlFor="c-linkedin" className="block text-sm font-semibold">
                      LinkedIn Profile URL (optional, hidden on site while blank)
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
                      placeholder="https://www.linkedin.com/in/your-profile"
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
                      onChange={(e) => void handleImportJson(e.target.files?.[0])}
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

                  <button
                    type="button"
                    onClick={async () => {
                      const res = await restoreFactoryDefault();
                      setFeedback({
                        kind: res.ok ? 'success' : 'error',
                        text: res.ok
                          ? 'Restored original portfolio content defaults.'
                          : res.message,
                      });
                    }}
                    className="rounded-full border border-[#9E2A2B] text-[#9E2A2B] hover:bg-[#FFF5F5] text-xs font-bold px-5 min-h-[44px]"
                  >
                    Restore Original Defaults
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
