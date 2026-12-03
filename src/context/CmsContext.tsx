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
import { isValidPortfolioContent, normalizePortfolioContent } from '../utils/contentValidation';
import { buildGoogleFontsUrl, buildThemeCss } from '../utils/theme';

const LOCAL_STORAGE_KEY = 'mahliza_portfolio_cms_v1';

export type CmsStatus = 'loading' | 'ready' | 'error';
export type CmsStorageMode = 'cloudflare-r2' | 'dev-fs' | 'static';

interface SaveResult {
  ok: boolean;
  persistedToFile: boolean;
  unauthorized?: boolean;
  message: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface UploadResult {
  ok: boolean;
  url?: string;
  unauthorized?: boolean;
  error?: string;
}

interface CmsContextValue {
  content: PortfolioContent;
  status: CmsStatus;
  errorMessage: string | null;
  hasLocalDraft: boolean;
  devApiWritable: boolean;
  devApiAuthenticated: boolean;
  devEnvPasscodeManaged: boolean;
  cmsStorageMode: CmsStorageMode;
  reloadContent: () => Promise<void>;
  authenticateDevCms: (passcode: string) => Promise<AuthResult>;
  logoutDevCms: () => Promise<void>;
  saveContent: (next: PortfolioContent) => Promise<SaveResult>;
  resetToPublished: () => Promise<void>;
  restoreFactoryDefault: () => Promise<SaveResult>;
  uploadImage: (file: File) => Promise<UploadResult>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<PortfolioContent>(DEFAULT_PORTFOLIO_CONTENT);
  const [status, setStatus] = useState<CmsStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasLocalDraft, setHasLocalDraft] = useState(false);
  const [devApiWritable, setDevApiWritable] = useState(false);
  const [devApiAuthenticated, setDevApiAuthenticated] = useState(false);
  const [devEnvPasscodeManaged, setDevEnvPasscodeManaged] = useState(false);
  const [cmsStorageMode, setCmsStorageMode] = useState<CmsStorageMode>('static');

  const checkDevApi = useCallback(async () => {
    try {
      const res = await fetch('/api/cms/status', {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (res.ok) {
        const contentType = res.headers.get('content-type') ?? '';
        if (!contentType.includes('application/json')) {
          setDevApiWritable(false);
          setDevApiAuthenticated(false);
          setDevEnvPasscodeManaged(false);
          setCmsStorageMode('static');
          return;
        }
        const data = (await res.json()) as {
          writable?: boolean;
          authenticated?: boolean;
          envPasscodeManaged?: boolean;
          storage?: string;
          mode?: string;
        };
        const writable = Boolean(data.writable);
        setDevApiWritable(writable);
        setDevApiAuthenticated(Boolean(data.authenticated));
        setDevEnvPasscodeManaged(Boolean(data.envPasscodeManaged));
        if (writable && data.storage === 'cloudflare-r2') {
          setCmsStorageMode('cloudflare-r2');
        } else if (writable && data.mode === 'dev-fs') {
          setCmsStorageMode('dev-fs');
        } else {
          setCmsStorageMode('static');
        }
      } else {
        setDevApiWritable(false);
        setDevApiAuthenticated(false);
        setDevEnvPasscodeManaged(false);
        setCmsStorageMode('static');
      }
    } catch {
      setDevApiWritable(false);
      setDevApiAuthenticated(false);
      setDevEnvPasscodeManaged(false);
      setCmsStorageMode('static');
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
          setContent(normalizePortfolioContent(parsedDraft));
          setHasLocalDraft(true);
          setStatus('ready');
          return;
        }
        window.localStorage.removeItem(LOCAL_STORAGE_KEY);
      }
    } catch {
      try {
        window.localStorage.removeItem(LOCAL_STORAGE_KEY);
      } catch {
        // Ignore private-browsing storage errors.
      }
    }

    try {
      let data: unknown = null;
      const cacheBust = Date.now();

      // Prefer live CMS API (Cloudflare R2 or local dev API), then fall back to static /content.json.
      try {
        const apiRes = await fetch(`/api/cms/content?t=${cacheBust}`, { cache: 'no-store' });
        const apiType = apiRes.headers.get('content-type') ?? '';
        if (apiRes.ok && apiType.includes('application/json')) {
          data = (await apiRes.json()) as unknown;
        }
      } catch {
        // Fall back to static /content.json below.
      }

      if (data === null) {
        const res = await fetch(`/content.json?t=${cacheBust}`, { cache: 'no-store' });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        data = (await res.json()) as unknown;
      }

      if (!isValidPortfolioContent(data)) {
        throw new Error('Published content.json is missing required sections.');
      }
      setContent(normalizePortfolioContent(data));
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
    const { siteTitle, siteDescription, ogImage, siteUrl, fullName } = content.meta;
    if (siteTitle) {
      document.title = siteTitle;
    }

    const upsertMeta = (attr: 'name' | 'property', key: string, value: string) => {
      const trimmed = value.trim();
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!trimmed) {
        if (el) el.remove();
        return;
      }
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', trimmed);
    };

    const resolvedOgImage = (() => {
      const raw = ogImage.trim();
      if (!raw) return '';
      if (/^https?:\/\//i.test(raw)) return raw;
      const base = siteUrl.trim() || window.location.origin;
      try {
        return new URL(raw, base).toString();
      } catch {
        return raw;
      }
    })();

    upsertMeta('name', 'description', siteDescription);
    upsertMeta('property', 'og:title', siteTitle);
    upsertMeta('property', 'og:description', siteDescription);
    upsertMeta('property', 'og:image', resolvedOgImage);
    upsertMeta('property', 'og:image:alt', `${fullName} portfolio preview`);
    upsertMeta('property', 'og:url', siteUrl.trim());
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', siteTitle);
    upsertMeta('name', 'twitter:description', siteDescription);
    upsertMeta('name', 'twitter:image', resolvedOgImage);
  }, [
    content.meta.siteTitle,
    content.meta.siteDescription,
    content.meta.ogImage,
    content.meta.siteUrl,
    content.meta.fullName,
  ]);

  useEffect(() => {
    const theme = content.theme;
    const styleId = 'portfolio-theme-vars';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = buildThemeCss(theme, '.portfolio-themed');

    const fontsUrl = buildGoogleFontsUrl(theme.displayFont, theme.bodyFont);
    const linkId = 'portfolio-theme-fonts';
    let linkEl = document.getElementById(linkId) as HTMLLinkElement | null;
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.id = linkId;
      linkEl.rel = 'stylesheet';
      document.head.appendChild(linkEl);
    }
    if (linkEl.href !== fontsUrl) {
      linkEl.href = fontsUrl;
    }

    const themeColorMeta = document.head.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeColorMeta && theme.colors.canvas) {
      themeColorMeta.setAttribute('content', theme.colors.canvas);
    }
  }, [content.theme]);

  const authenticateDevCms = useCallback(async (passcode: string): Promise<AuthResult> => {
    try {
      const res = await fetch('/api/cms/auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        setDevApiAuthenticated(true);
        return { ok: true };
      }
      setDevApiAuthenticated(false);
      return { ok: false, error: data.error ?? 'Authentication failed.' };
    } catch {
      return { ok: false, error: 'Unable to reach local CMS authentication endpoint.' };
    }
  }, []);

  const logoutDevCms = useCallback(async () => {
    setDevApiAuthenticated(false);
    try {
      await fetch('/api/cms/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } catch {
      // Ignore network errors on logout.
    }
  }, []);

  const saveContent = useCallback(
    async (next: PortfolioContent): Promise<SaveResult> => {
      const normalized = normalizePortfolioContent(next);

      if (devApiWritable) {
        try {
          const res = await fetch('/api/cms/content', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(normalized),
          });
          const data = (await res.json().catch(() => ({}))) as {
            ok?: boolean;
            message?: string;
            error?: string;
          };

          if (res.status === 401) {
            setDevApiAuthenticated(false);
            return {
              ok: false,
              persistedToFile: false,
              unauthorized: true,
              message: data.error ?? 'CMS session expired. Please unlock again.',
            };
          }

          if (res.ok) {
            setContent(normalized);
            try {
              window.localStorage.removeItem(LOCAL_STORAGE_KEY);
            } catch {
              // Ignore storage cleanup failure.
            }
            setHasLocalDraft(false);
            return {
              ok: true,
              persistedToFile: true,
              message:
                data.message ??
                (cmsStorageMode === 'cloudflare-r2'
                  ? 'Saved to Cloudflare R2 and updated live website.'
                  : 'Saved directly to public/content.json and updated live preview.'),
            };
          }

          return {
            ok: false,
            persistedToFile: false,
            message: data.error ?? 'Unable to save content to public/content.json.',
          };
        } catch {
          return {
            ok: false,
            persistedToFile: false,
            message: 'Local dev server could not be reached. Check that npm run dev is running.',
          };
        }
      }

      setContent(normalized);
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
    [devApiWritable, cmsStorageMode],
  );

  const resetToPublished = useCallback(async () => {
    try {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {
      // Ignore private-browsing storage errors.
    }
    setHasLocalDraft(false);
    await reloadContent();
  }, [reloadContent]);

  const restoreFactoryDefault = useCallback(async (): Promise<SaveResult> => {
    try {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {
      // Ignore private-browsing storage errors.
    }
    return saveContent(DEFAULT_PORTFOLIO_CONTENT);
  }, [saveContent]);

  const uploadImage = useCallback(
    async (file: File): Promise<UploadResult> => {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        return { ok: false, error: 'Please select a JPEG, PNG, or WebP image.' };
      }
      if (file.size === 0 || file.size > 6 * 1024 * 1024) {
        return { ok: false, error: 'Image file must be between 1 byte and 6 MB.' };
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
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filename: file.name, dataUrl }),
          });
          const data = (await res.json().catch(() => ({}))) as {
            ok?: boolean;
            url?: string;
            error?: string;
          };

          if (res.status === 401) {
            setDevApiAuthenticated(false);
            return {
              ok: false,
              unauthorized: true,
              error: data.error ?? 'CMS session expired. Please unlock again.',
            };
          }

          if (res.ok && data.url) {
            return { ok: true, url: data.url };
          }
          return { ok: false, error: data.error ?? 'Upload failed.' };
        } catch {
          return { ok: false, error: 'CMS upload endpoint unreachable.' };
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
        devApiAuthenticated,
        devEnvPasscodeManaged,
        cmsStorageMode,
        reloadContent,
        authenticateDevCms,
        logoutDevCms,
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
