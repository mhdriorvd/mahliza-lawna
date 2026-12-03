import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const MAX_JSON_BYTES = 2 * 1024 * 1024;
const MAX_UPLOAD_BODY_BYTES = 9 * 1024 * 1024;
const MAX_DECODED_IMAGE_BYTES = 6 * 1024 * 1024;
const REQUEST_TIMEOUT_MS = 15_000;

const SESSION_COOKIE_NAME = 'mahliza_cms_session';
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_FAILURES = 10;
const DEFAULT_FALLBACK_PASSCODE = 'mahliza2026';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const REQUIRED_TOP_SECTIONS = [
  'meta',
  'hero',
  'personal',
  'education',
  'experience',
  'gallery',
  'contact',
] as const;

class HttpError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf-8').digest();
}

function timingSafeEquals(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256Buffer(a), sha256Buffer(b));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function hasForbiddenKeys(value: unknown, depth = 0): boolean {
  if (depth > 16 || !value || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    return value.some((item) => hasForbiddenKeys(item, depth + 1));
  }
  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key)) return true;
    if (hasForbiddenKeys((value as Record<string, unknown>)[key], depth + 1)) return true;
  }
  return false;
}

function isSafeHttpUrlOrEmpty(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isSafeImageReference(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) {
    if (trimmed.includes('..') || trimmed.includes('\\')) return false;
    return /^\/images\/[A-Za-z0-9/_-]+\.(?:jpe?g|png|webp)$/i.test(trimmed);
  }
  if (trimmed.startsWith('data:')) {
    return /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed);
  }
  return isSafeHttpUrlOrEmpty(trimmed);
}

function validateContentPayload(parsed: unknown): string | null {
  if (!isRecord(parsed)) {
    return 'Content payload must be a JSON object.';
  }
  if (hasForbiddenKeys(parsed)) {
    return 'Payload contains disallowed property names.';
  }
  for (const key of REQUIRED_TOP_SECTIONS) {
    if (!isRecord(parsed[key])) {
      return `Missing required "${key}" section.`;
    }
  }

  const meta = parsed.meta as Record<string, unknown>;
  const hero = parsed.hero as Record<string, unknown>;
  const personal = parsed.personal as Record<string, unknown>;
  const education = parsed.education as Record<string, unknown>;
  const experience = parsed.experience as Record<string, unknown>;
  const gallery = parsed.gallery as Record<string, unknown>;
  const contact = parsed.contact as Record<string, unknown>;

  if (!isSafeHttpUrlOrEmpty(meta.cvDriveUrl)) {
    return 'meta.cvDriveUrl must be a valid http(s) URL or empty.';
  }
  const hexRe = /^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
  if (parsed.theme !== undefined) {
    if (!isRecord(parsed.theme)) {
      return 'theme must be a JSON object.';
    }
    const fontRe = /^[A-Za-z0-9 ]{2,48}$/;
    for (const fontKey of ['displayFont', 'bodyFont'] as const) {
      const fVal = parsed.theme[fontKey];
      if (fVal !== undefined && (typeof fVal !== 'string' || !fontRe.test(fVal.trim()))) {
        return `theme.${fontKey} must be a valid font name.`;
      }
    }
    if (isRecord(parsed.theme.colors)) {
      for (const [k, v] of Object.entries(parsed.theme.colors)) {
        if (v !== undefined && v !== '' && (typeof v !== 'string' || !hexRe.test(v.trim()))) {
          return `theme.colors.${k} must be a valid hex color (#RRGGBB).`;
        }
      }
    }
    if (isRecord(parsed.theme.sections)) {
      for (const [secKey, secVal] of Object.entries(parsed.theme.sections)) {
        if (!isRecord(secVal)) {
          return `theme.sections.${secKey} must be an object.`;
        }
        for (const [slotKey, hexVal] of Object.entries(secVal)) {
          if (
            hexVal !== undefined &&
            hexVal !== '' &&
            (typeof hexVal !== 'string' || !hexRe.test(hexVal.trim()))
          ) {
            return `theme.sections.${secKey}.${slotKey} must be a valid hex color (#RRGGBB) or empty.`;
          }
        }
      }
    }
  }
  if (!isSafeHttpUrlOrEmpty(meta.siteUrl)) {
    return 'meta.siteUrl must be a valid http(s) URL or empty.';
  }
  if (!isSafeImageReference(meta.ogImage)) {
    return 'meta.ogImage must be a safe /images/ path or http(s) URL.';
  }
  if (
    meta.showFooterNav !== undefined &&
    typeof meta.showFooterNav !== 'boolean'
  ) {
    return 'meta.showFooterNav must be a boolean.';
  }
  if (
    meta.showFooterAdminLink !== undefined &&
    typeof meta.showFooterAdminLink !== 'boolean'
  ) {
    return 'meta.showFooterAdminLink must be a boolean.';
  }
  if (!isSafeHttpUrlOrEmpty(contact.instagramUrl)) {
    return 'contact.instagramUrl must be a valid http(s) URL or empty.';
  }
  if (!isSafeHttpUrlOrEmpty(contact.linkedinUrl)) {
    return 'contact.linkedinUrl must be a valid http(s) URL or empty.';
  }
  if (!isSafeImageReference(hero.heroImage)) {
    return 'hero.heroImage must be a safe /images/ path or http(s) URL.';
  }
  if (Array.isArray(hero.cards)) {
    for (const card of hero.cards) {
      if (!isRecord(card)) continue;
      for (const colorField of ['iconBg', 'iconColor'] as const) {
        const val = card[colorField];
        if (val !== undefined && val !== '' && (typeof val !== 'string' || !hexRe.test(val.trim()))) {
          return `Each hero card ${colorField} must be a valid hex color or empty.`;
        }
      }
    }
  }
  if (!isSafeImageReference(personal.aboutImage)) {
    return 'personal.aboutImage must be a safe /images/ path or http(s) URL.';
  }
  if (personal.softwareItems !== undefined) {
    if (!Array.isArray(personal.softwareItems)) {
      return 'personal.softwareItems must be an array.';
    }
    for (const sw of personal.softwareItems) {
      if (!isRecord(sw) || !isSafeImageReference(sw.customLogo)) {
        return 'Each software customLogo must be a safe /images/ path or http(s) URL.';
      }
      if (
        sw.rating !== undefined &&
        (typeof sw.rating !== 'number' || !Number.isFinite(sw.rating) || sw.rating < 0 || sw.rating > 5)
      ) {
        return 'Each software rating must be a number between 0 and 5.';
      }
      if (sw.logoStyle !== undefined) {
        if (!isRecord(sw.logoStyle)) {
          return 'Each software logoStyle must be an object.';
        }
        if (
          sw.logoStyle.zoom !== undefined &&
          (typeof sw.logoStyle.zoom !== 'number' ||
            !Number.isFinite(sw.logoStyle.zoom) ||
            sw.logoStyle.zoom < 70 ||
            sw.logoStyle.zoom > 160)
        ) {
          return 'Each software logo zoom must be between 70 and 160.';
        }
      }
    }
  }
  if (!Array.isArray(education.items) || !Array.isArray(experience.items)) {
    return 'Education and experience items must be arrays.';
  }
  for (const edu of education.items) {
    if (!isRecord(edu) || !isSafeImageReference(edu.logo)) {
      return 'Each education logo must be a safe /images/ path or http(s) URL.';
    }
    if (edu.logoStyle !== undefined) {
      if (!isRecord(edu.logoStyle)) {
        return 'Each education logoStyle must be an object.';
      }
      if (
        edu.logoStyle.zoom !== undefined &&
        (typeof edu.logoStyle.zoom !== 'number' ||
          !Number.isFinite(edu.logoStyle.zoom) ||
          edu.logoStyle.zoom < 70 ||
          edu.logoStyle.zoom > 160)
      ) {
        return 'Each education logo zoom must be between 70 and 160.';
      }
    }
  }
  if (!Array.isArray(gallery.items)) {
    return 'Gallery items must be an array.';
  }
  for (const slide of gallery.items) {
    if (!isRecord(slide) || !isSafeImageReference(slide.image)) {
      return 'Each gallery slide image must be a safe /images/ path or http(s) URL.';
    }
    for (const axis of ['focusX', 'focusY'] as const) {
      const val = slide[axis];
      if (val !== undefined && (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 100)) {
        return `Each gallery slide ${axis} must be a number between 0 and 100.`;
      }
    }
  }
  return null;
}

/**
 * Inspects decoded binary header magic bytes so mislabeled files cannot be uploaded as images.
 */
function detectImageMimeFromBytes(buffer: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    if (key) cookies[key] = val;
  }
  return cookies;
}

function isSameOriginLoopbackRequest(req: IncomingMessage): boolean {
  const secFetchSite = req.headers['sec-fetch-site'];
  if (
    typeof secFetchSite === 'string' &&
    secFetchSite !== 'same-origin' &&
    secFetchSite !== 'none'
  ) {
    return false;
  }

  const hostHeader = req.headers.host;
  if (!hostHeader) return false;

  const origin = req.headers.origin;
  if (origin) {
    try {
      const parsed = new URL(origin);
      const isLoopback = parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost';
      if (!isLoopback || parsed.host !== hostHeader) {
        return false;
      }
    } catch {
      return false;
    }
  }

  return true;
}

function requireJsonContentType(req: IncomingMessage): boolean {
  const contentType = req.headers['content-type'] ?? '';
  return contentType.toLowerCase().split(';')[0].trim() === 'application/json';
}

function readRequestBody(req: IncomingMessage, maxBytes: number): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0;
    let settled = false;
    const chunks: Buffer[] = [];

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new HttpError(408, 'Request timed out.'));
      req.destroy();
    }, REQUEST_TIMEOUT_MS);

    const finish = (err?: Error, value?: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (err) reject(err);
      else resolve(value ?? '');
    };

    req.on('data', (chunk: Buffer) => {
      if (settled) return;
      size += chunk.length;
      if (size > maxBytes) {
        finish(new HttpError(413, 'Payload exceeds size limit.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => finish(undefined, Buffer.concat(chunks).toString('utf-8')));
    req.on('error', () => finish(new HttpError(400, 'Unable to read request body.')));
  });
}

function sendJson(res: ServerResponse, statusCode: number, data: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

function applySecurityHeaders(res: ServerResponse, mode: 'dev' | 'preview') {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');

  if (mode === 'preview') {
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: https:",
        "connect-src 'self'",
        "object-src 'none'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; '),
    );
  } else {
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: https:",
        "connect-src 'self' ws: wss:",
        "object-src 'none'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; '),
    );
  }
}

async function atomicWriteFile(filePath: string, data: string | Buffer) {
  const dir = path.dirname(filePath);
  const tempPath = path.join(dir, `.${path.basename(filePath)}.${crypto.randomBytes(6).toString('hex')}.tmp`);
  await fs.writeFile(tempPath, data);
  await fs.rename(tempPath, filePath);
}

function portfolioCmsPlugin(): Plugin {
  const publicDir = path.resolve(__dirname, 'public');
  const contentFile = path.join(publicDir, 'content.json');
  const imagesDir = path.join(publicDir, 'images');

  const sessions = new Map<string, number>();
  const authFailures = new Map<string, { count: number; resetAt: number }>();

  const pruneExpiredSessions = () => {
    const now = Date.now();
    for (const [token, expiresAt] of sessions.entries()) {
      if (expiresAt <= now) sessions.delete(token);
    }
  };

  const getValidSessionToken = (req: IncomingMessage): string | null => {
    pruneExpiredSessions();
    const token = parseCookies(req.headers.cookie)[SESSION_COOKIE_NAME];
    if (!token) return null;
    const expiresAt = sessions.get(token);
    if (!expiresAt || expiresAt <= Date.now()) {
      sessions.delete(token);
      return null;
    }
    return token;
  };

  const getExpectedPasscode = async (): Promise<string> => {
    const envPasscode = process.env.CMS_PASSCODE?.trim();
    if (envPasscode) return envPasscode;
    try {
      const raw = await fs.readFile(contentFile, 'utf-8');
      const parsed = JSON.parse(raw) as { meta?: { cmsPasscode?: unknown } };
      if (typeof parsed.meta?.cmsPasscode === 'string' && parsed.meta.cmsPasscode.trim()) {
        return parsed.meta.cmsPasscode.trim();
      }
    } catch {
      // Fall back to default passcode when content.json cannot be read yet.
    }
    return DEFAULT_FALLBACK_PASSCODE;
  };

  const getClientKey = (req: IncomingMessage): string => req.socket.remoteAddress ?? 'local';

  const checkRateLimit = (clientKey: string): { allowed: boolean; retryAfterSec: number } => {
    const now = Date.now();
    const record = authFailures.get(clientKey);
    if (!record || record.resetAt <= now) {
      authFailures.delete(clientKey);
      return { allowed: true, retryAfterSec: 0 };
    }
    if (record.count >= AUTH_MAX_FAILURES) {
      return { allowed: false, retryAfterSec: Math.ceil((record.resetAt - now) / 1000) };
    }
    return { allowed: true, retryAfterSec: 0 };
  };

  const recordAuthFailure = (clientKey: string) => {
    const now = Date.now();
    const record = authFailures.get(clientKey);
    if (!record || record.resetAt <= now) {
      authFailures.set(clientKey, { count: 1, resetAt: now + AUTH_WINDOW_MS });
      return;
    }
    record.count += 1;
  };

  return {
    name: 'portfolio-cms-dev-api',

    async transformIndexHtml(html) {
      try {
        const raw = await fs.readFile(contentFile, 'utf-8');
        const parsed = JSON.parse(raw) as { meta?: Record<string, unknown> };
        const meta = parsed?.meta;
        if (!meta || typeof meta !== 'object') return html;

        const escapeHtmlAttr = (val: string) =>
          val
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        const title =
          typeof meta.siteTitle === 'string' && meta.siteTitle.trim() ? meta.siteTitle.trim() : '';
        const description =
          typeof meta.siteDescription === 'string' && meta.siteDescription.trim()
            ? meta.siteDescription.trim()
            : '';
        const siteUrl =
          typeof meta.siteUrl === 'string' && isSafeHttpUrlOrEmpty(meta.siteUrl)
            ? meta.siteUrl.trim()
            : '';
        const rawOgImage =
          typeof meta.ogImage === 'string' && isSafeImageReference(meta.ogImage)
            ? meta.ogImage.trim()
            : '/images/mahliza-hero.jpg';
        const resolvedOgImage = (() => {
          if (!rawOgImage) return '';
          if (/^https?:\/\//i.test(rawOgImage)) return rawOgImage;
          if (siteUrl) {
            try {
              return new URL(rawOgImage, siteUrl).toString();
            } catch {
              return rawOgImage;
            }
          }
          return rawOgImage;
        })();

        let out = html;
        if (title) {
          out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(title)}</title>`);
          out = out.replace(
            /(<meta\s+property="og:title"\s+content=")[^"]*(")/i,
            `$1${escapeHtmlAttr(title)}$2`,
          );
          out = out.replace(
            /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i,
            `$1${escapeHtmlAttr(title)}$2`,
          );
        }
        if (description) {
          out = out.replace(
            /(<meta\s+name="description"\s+content=")[^"]*(")/i,
            `$1${escapeHtmlAttr(description)}$2`,
          );
          out = out.replace(
            /(<meta\s+property="og:description"\s+content=")[^"]*(")/i,
            `$1${escapeHtmlAttr(description)}$2`,
          );
          out = out.replace(
            /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i,
            `$1${escapeHtmlAttr(description)}$2`,
          );
        }
        if (resolvedOgImage) {
          out = out.replace(
            /(<meta\s+property="og:image"\s+content=")[^"]*(")/i,
            `$1${escapeHtmlAttr(resolvedOgImage)}$2`,
          );
          out = out.replace(
            /(<meta\s+name="twitter:image"\s+content=")[^"]*(")/i,
            `$1${escapeHtmlAttr(resolvedOgImage)}$2`,
          );
        }
        if (siteUrl) {
          const urlTag = `\n    <meta property="og:url" content="${escapeHtmlAttr(siteUrl)}" />`;
          out = out.replace(
            /(<meta\s+property="og:type"\s+content="website"\s*\/>)/i,
            `$1${urlTag}`,
          );
        }
        return out;
      } catch {
        return html;
      }
    },

    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        applySecurityHeaders(res, 'preview');
        const pathname = (req.url ?? '/').split('?')[0];
        if (pathname === '/content.json') {
          res.setHeader('Cache-Control', 'no-store');
        }
        next();
      });
    },

    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        applySecurityHeaders(res, 'dev');
        const pathname = (req.url ?? '/').split('?')[0];

        if (pathname === '/content.json') {
          res.setHeader('Cache-Control', 'no-store');
        }

        // Serve public/images/* directly from disk so newly uploaded images work immediately
        // even while **/public/images/** stays ignored by chokidar on Windows.
        if (
          (req.method === 'GET' || req.method === 'HEAD') &&
          pathname.startsWith('/images/') &&
          !pathname.includes('..') &&
          !pathname.includes('\\')
        ) {
          const ext = path.extname(pathname).toLowerCase();
          const mime =
            ext === '.png'
              ? 'image/png'
              : ext === '.webp'
                ? 'image/webp'
                : ext === '.jpg' || ext === '.jpeg'
                  ? 'image/jpeg'
                  : null;

          if (mime) {
            try {
              const relPath = pathname.slice('/images/'.length);
              const resolvedImagesDir = await fs.realpath(imagesDir);
              const targetPath = path.resolve(resolvedImagesDir, relPath);
              if (targetPath.startsWith(`${resolvedImagesDir}${path.sep}`)) {
                const fileBuffer = await fs.readFile(targetPath);
                res.statusCode = 200;
                res.setHeader('Content-Type', mime);
                res.setHeader('Content-Length', String(fileBuffer.byteLength));
                res.setHeader('Cache-Control', 'no-store');
                res.end(req.method === 'HEAD' ? undefined : fileBuffer);
                return;
              }
            } catch {
              // Fall through to Vite default handler if file does not exist.
            }
          }
        }

        if (!pathname.startsWith('/api/cms/')) {
          next();
          return;
        }

        if (pathname === '/api/cms/status') {
          if (req.method !== 'GET') {
            res.setHeader('Allow', 'GET');
            sendJson(res, 405, { error: 'Method not allowed.' });
            return;
          }
          sendJson(res, 200, {
            mode: 'dev-fs',
            writable: true,
            authenticated: Boolean(getValidSessionToken(req)),
            envPasscodeManaged: Boolean(process.env.CMS_PASSCODE?.trim()),
          });
          return;
        }

        if (!isSameOriginLoopbackRequest(req)) {
          sendJson(res, 403, { error: 'Cross-origin requests to CMS API are blocked.' });
          return;
        }

        if (pathname === '/api/cms/logout') {
          if (req.method !== 'POST') {
            res.setHeader('Allow', 'POST');
            sendJson(res, 405, { error: 'Method not allowed.' });
            return;
          }
          const token = parseCookies(req.headers.cookie)[SESSION_COOKIE_NAME];
          if (token) sessions.delete(token);
          res.setHeader(
            'Set-Cookie',
            `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/api/cms; Max-Age=0`,
          );
          sendJson(res, 200, { ok: true });
          return;
        }

        if (pathname === '/api/cms/auth') {
          if (req.method !== 'POST') {
            res.setHeader('Allow', 'POST');
            sendJson(res, 405, { error: 'Method not allowed.' });
            return;
          }
          if (!requireJsonContentType(req)) {
            sendJson(res, 415, { error: 'Content-Type must be application/json.' });
            return;
          }

          const clientKey = getClientKey(req);
          const rate = checkRateLimit(clientKey);
          if (!rate.allowed) {
            res.setHeader('Retry-After', String(rate.retryAfterSec));
            sendJson(res, 429, { error: 'Too many failed attempts. Try again later.' });
            return;
          }

          try {
            const raw = await readRequestBody(req, 4096);
            const payload = JSON.parse(raw) as { passcode?: unknown };
            if (
              typeof payload.passcode !== 'string' ||
              payload.passcode.trim().length === 0 ||
              payload.passcode.length > 128
            ) {
              sendJson(res, 400, { error: 'Passcode is required.' });
              return;
            }

            const expected = await getExpectedPasscode();
            if (!timingSafeEquals(payload.passcode.trim(), expected)) {
              recordAuthFailure(clientKey);
              sendJson(res, 401, { error: 'Incorrect passcode.' });
              return;
            }

            authFailures.delete(clientKey);
            const token = crypto.randomBytes(32).toString('hex');
            sessions.set(token, Date.now() + SESSION_TTL_MS);
            res.setHeader(
              'Set-Cookie',
              `${SESSION_COOKIE_NAME}=${token}; HttpOnly; SameSite=Strict; Path=/api/cms; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
            );
            sendJson(res, 200, { ok: true });
          } catch (err) {
            if (err instanceof HttpError) {
              sendJson(res, err.statusCode, { error: err.message });
              return;
            }
            sendJson(res, 400, { error: 'Invalid authentication payload.' });
          }
          return;
        }

        if (pathname === '/api/cms/content') {
          if (req.method === 'GET') {
            try {
              const raw = await fs.readFile(contentFile, 'utf-8');
              const parsed = JSON.parse(raw) as unknown;
              sendJson(res, 200, parsed);
            } catch {
              sendJson(res, 404, { error: 'Published content.json was not found.' });
            }
            return;
          }
          if (req.method !== 'POST') {
            res.setHeader('Allow', 'GET, POST');
            sendJson(res, 405, { error: 'Method not allowed.' });
            return;
          }
          if (!requireJsonContentType(req)) {
            sendJson(res, 415, { error: 'Content-Type must be application/json.' });
            return;
          }
          if (!getValidSessionToken(req)) {
            sendJson(res, 401, { error: 'CMS session expired or unauthorized. Please unlock again.' });
            return;
          }

          try {
            const raw = await readRequestBody(req, MAX_JSON_BYTES);
            const parsed = JSON.parse(raw) as unknown;
            const validationError = validateContentPayload(parsed);
            if (validationError) {
              sendJson(res, 422, { error: validationError });
              return;
            }
            await fs.mkdir(publicDir, { recursive: true });
            await atomicWriteFile(contentFile, `${JSON.stringify(parsed, null, 2)}\n`);
            sendJson(res, 200, { ok: true, savedTo: 'public/content.json' });
          } catch (err) {
            if (err instanceof HttpError) {
              sendJson(res, err.statusCode, { error: err.message });
              return;
            }
            sendJson(res, 400, { error: 'Unable to parse or save content payload.' });
          }
          return;
        }

        if (pathname === '/api/cms/upload') {
          if (req.method !== 'POST') {
            res.setHeader('Allow', 'POST');
            sendJson(res, 405, { error: 'Method not allowed.' });
            return;
          }
          if (!requireJsonContentType(req)) {
            sendJson(res, 415, { error: 'Content-Type must be application/json.' });
            return;
          }
          if (!getValidSessionToken(req)) {
            sendJson(res, 401, { error: 'CMS session expired or unauthorized. Please unlock again.' });
            return;
          }

          try {
            const raw = await readRequestBody(req, MAX_UPLOAD_BODY_BYTES);
            const payload = JSON.parse(raw) as { filename?: unknown; dataUrl?: unknown };
            if (typeof payload.dataUrl !== 'string' || !payload.dataUrl) {
              sendJson(res, 400, { error: 'Missing image data.' });
              return;
            }
            const match = payload.dataUrl.match(
              /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/,
            );
            if (!match) {
              sendJson(res, 400, { error: 'Only JPEG, PNG, and WebP images are supported.' });
              return;
            }

            const declaredMime = match[1];
            const buffer = Buffer.from(match[2], 'base64');
            if (buffer.length === 0 || buffer.length > MAX_DECODED_IMAGE_BYTES) {
              sendJson(res, 413, { error: 'Image must be between 1 byte and 6 MB.' });
              return;
            }

            const detectedMime = detectImageMimeFromBytes(buffer);
            if (detectedMime !== declaredMime) {
              sendJson(res, 422, {
                error: 'File content does not match the declared JPEG, PNG, or WebP format.',
              });
              return;
            }

            const ext =
              detectedMime === 'image/png'
                ? '.png'
                : detectedMime === 'image/webp'
                  ? '.webp'
                  : '.jpg';
            const rawName = typeof payload.filename === 'string' ? payload.filename : 'photo';
            const rawBase = path.basename(rawName).replace(/\.[^.]+$/, '');
            const safeBase =
              rawBase
                .toLowerCase()
                .replace(/[^a-z0-9-_]+/g, '-')
                .replace(/^-+|-+$/g, '')
                .slice(0, 48) || 'photo';
            const suffix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
            const finalName = `${safeBase}-${suffix}${ext}`;

            await fs.mkdir(imagesDir, { recursive: true });
            const resolvedImagesDir = await fs.realpath(imagesDir);
            const targetPath = path.resolve(resolvedImagesDir, finalName);
            if (!targetPath.startsWith(`${resolvedImagesDir}${path.sep}`)) {
              sendJson(res, 400, { error: 'Invalid upload destination.' });
              return;
            }

            await atomicWriteFile(targetPath, buffer);
            sendJson(res, 200, { ok: true, url: `/images/${finalName}` });
          } catch (err) {
            if (err instanceof HttpError) {
              sendJson(res, err.statusCode, { error: err.message });
              return;
            }
            sendJson(res, 400, { error: 'Image upload failed.' });
          }
          return;
        }

        sendJson(res, 404, { error: 'Unknown CMS endpoint.' });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), portfolioCmsPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) {
            return 'motion-vendor';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false,
    watch: {
      ignored: ['**/slider/**', '**/dist/**', '**/public/images/**'],
      awaitWriteFinish: {
        stabilityThreshold: 250,
        pollInterval: 100,
      },
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: false,
  },
});
