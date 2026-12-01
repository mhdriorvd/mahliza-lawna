import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_PORTFOLIO_CONTENT } from '../data/defaultContent';
import type { PortfolioContent } from '../types/cms';

const LOCAL_STORAGE_KEY = 'mahliza_portfolio_cms_v1';

export type CmsStatus = 'loading' | 'ready' | 'error';

interface SaveResult {
  ok: boolean;
  persistedToFile: boolean;
  message: string;
}

interface CmsContextValue {
  content: PortfolioContent;
  status: CmsStatus;
  errorMessage: string | null;
  hasLocalDraft: boolean;
  devApiWritable: boolean;
  reloadContent: () => Promise<void>;
  saveContent: (next: PortfolioContent) => Promise<SaveResult>;
  resetToPublished: () => Promise<void>;
  restoreFactoryDefault: () => Promise<SaveResult>;
  uploadImage: (file: File) => Promise<{ ok: boolean; url?: string; error?: string }>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function isValidPortfolioContent(value: unknown): value is PortfolioContent {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const candidate = value as Partial<PortfolioContent>;
  return Boolean(
    candidate.meta &&
      candidate.hero &&
      candidate.personal &&
      candidate.education &&
      candidate.experience &&
      candidate.contact,
  );
}

function mergeWithDefaults(partial: Partial<PortfolioContent>): PortfolioContent {
  return {
    meta: { ...DEFAULT_PORTFOLIO_CONTENT.meta, ...partial.meta },
    hero: {
      ...DEFAULT_PORTFOLIO_CONTENT.hero,
      ...partial.hero,
      cards: Array.isArray(partial.hero?.cards)
        ? partial.hero.cards
        : DEFAULT_PORTFOLIO_CONTENT.hero.cards,
    },
    personal: {
      ...DEFAULT_PORTFOLIO_CONTENT.personal,
      ...partial.personal,
      paragraphs: Array.isArray(partial.personal?.paragraphs)
        ? partial.personal.paragraphs
        : DEFAULT_PORTFOLIO_CONTENT.personal.paragraphs,
      careerFocus: Array.isArray(partial.personal?.careerFocus)
        ? partial.personal.careerFocus
        : DEFAULT_PORTFOLIO_CONTENT.personal.careerFocus,
      languages: Array.isArray(partial.personal?.languages)
        ? partial.personal.languages
        : DEFAULT_PORTFOLIO_CONTENT.personal.languages,
      softwareTools: Array.isArray(partial.personal?.softwareTools)
        ? partial.personal.softwareTools
        : DEFAULT_PORTFOLIO_CONTENT.personal.softwareTools,
      coreCompetencies: Array.isArray(partial.personal?.coreCompetencies)
        ? partial.personal.coreCompetencies
        : DEFAULT_PORTFOLIO_CONTENT.personal.coreCompetencies,
    },
    education: {
      ...DEFAULT_PORTFOLIO_CONTENT.education,
      ...partial.education,
      items: Array.isArray(partial.education?.items)
        ? partial.education.items
        : DEFAULT_PORTFOLIO_CONTENT.education.items,
    },
    experience: {
      ...DEFAULT_PORTFOLIO_CONTENT.experience,
      ...partial.experience,
      categories:
        Array.isArray(partial.experience?.categories) && partial.experience.categories.length > 0
          ? partial.experience.categories
          : DEFAULT_PORTFOLIO_CONTENT.experience.categories,
      items: Array.isArray(partial.experience?.items)
        ? partial.experience.items
        : DEFAULT_PORTFOLIO_CONTENT.experience.items,
    },
    gallery: {
      ...DEFAULT_PORTFOLIO_CONTENT.gallery,
      ...partial.gallery,
      items: Array.isArray(partial.gallery?.items)
        ? partial.gallery.items
        : DEFAULT_PORTFOLIO_CONTENT.gallery.items,
    },
    contact: { ...DEFAULT_PORTFOLIO_CONTENT.contact, ...partial.contact },
  };
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<PortfolioContent>(DEFAULT_PORTFOLIO_CONTENT);
  const [status, setStatus] = useState<CmsStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasLocalDraft, setHasLocalDraft] = useState(false);
  const [devApiWritable, setDevApiWritable] = useState(false);

  const checkDevApi = useCallback(async () => {
    try {
      const res = await fetch('/api/cms/status', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { writable?: boolean };
        setDevApiWritable(Boolean(data.writable));
      } else {
        setDevApiWritable(false);
      }
    } catch {
      setDevApiWritable(false);
    }
  }, []);

  const reloadContent = useCallback(async () => {
    setStatus('loading');
    setErrorMessage(null);

    try {
      const savedDraftRaw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedDraftRaw) {
        const parsedDraft = JSON.parse(savedDraftRaw) as unknown;
        if (isValidPortfolioContent(parsedDraft)) {
          setContent(mergeWithDefaults(parsedDraft));
          setHasLocalDraft(true);
          setStatus('ready');
          return;
        }
      }
    } catch {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
    }

    try {
      const res = await fetch(`/content.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as unknown;
      if (!isValidPortfolioContent(data)) {
        throw new Error('Published content.json is missing required sections.');
      }
      setContent(mergeWithDefaults(data));
      setHasLocalDraft(false);
      setStatus('ready');
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Unable to reach content.json';
      setContent(DEFAULT_PORTFOLIO_CONTENT);
      setHasLocalDraft(false);
      setErrorMessage(reason);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void checkDevApi();
    void reloadContent();
  }, [checkDevApi, reloadContent]);

  useEffect(() => {
    if (content.meta.siteTitle) {
      document.title = content.meta.siteTitle;
    }
  }, [content.meta.siteTitle]);

  const saveContent = useCallback(
    async (next: PortfolioContent): Promise<SaveResult> => {
      const normalized = mergeWithDefaults(next);
      setContent(normalized);

      if (devApiWritable) {
        try {
          const res = await fetch('/api/cms/content', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(normalized),
          });
          if (res.ok) {
            window.localStorage.removeItem(LOCAL_STORAGE_KEY);
            setHasLocalDraft(false);
            return {
              ok: true,
              persistedToFile: true,
              message: 'Saved directly to public/content.json and updated live preview.',
            };
          }
        } catch {
          // Fall back to local browser draft if dev server write fails.
        }
      }

      try {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));
        setHasLocalDraft(true);
        return {
          ok: true,
          persistedToFile: false,
          message:
            'Saved to browser preview. Export content.json and replace public/content.json before deploying.',
        };
      } catch {
        return {
          ok: false,
          persistedToFile: false,
          message: 'Browser storage is full or unavailable. Export content.json to back up your edits.',
        };
      }
    },
    [devApiWritable],
  );

  const resetToPublished = useCallback(async () => {
    window.localStorage.removeItem(LOCAL_STORAGE_KEY);
    setHasLocalDraft(false);
    await reloadContent();
  }, [reloadContent]);

  const restoreFactoryDefault = useCallback(async (): Promise<SaveResult> => {
    window.localStorage.removeItem(LOCAL_STORAGE_KEY);
    return saveContent(DEFAULT_PORTFOLIO_CONTENT);
  }, [saveContent]);

  const uploadImage = useCallback(
    async (file: File): Promise<{ ok: boolean; url?: string; error?: string }> => {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        return { ok: false, error: 'Please select a JPEG, PNG, or WebP image.' };
      }
      if (file.size > 6 * 1024 * 1024) {
        return { ok: false, error: 'Image file must be under 6 MB.' };
      }

      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read selected file.'));
        reader.readAsDataURL(file);
      });

      if (devApiWritable) {
        try {
          const res = await fetch('/api/cms/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filename: file.name, dataUrl }),
          });
          const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
          if (res.ok && data.url) {
            return { ok: true, url: data.url };
          }
          return { ok: false, error: data.error ?? 'Upload failed.' };
        } catch {
          return { ok: false, error: 'Dev upload endpoint unreachable.' };
        }
      }

      return { ok: true, url: dataUrl };
    },
    [devApiWritable],
  );

  return (
    <CmsContext.Provider
      value={{
        content,
        status,
        errorMessage,
        hasLocalDraft,
        devApiWritable,
        reloadContent,
        saveContent,
        resetToPublished,
        restoreFactoryDefault,
        uploadImage,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within CmsProvider');
  }
  return ctx;
}
