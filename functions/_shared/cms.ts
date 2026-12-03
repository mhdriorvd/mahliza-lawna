import type { CmsEnv } from './types';

export const R2_CONTENT_KEY = 'cms/content.json';
export const R2_UPLOAD_PREFIX = 'uploads/';
export const SESSION_COOKIE_NAME = 'mahliza_cms_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 8;
export const MAX_CONTENT_BYTES = 512 * 1024;
export const MAX_UPLOAD_JSON_BYTES = 9 * 1024 * 1024;
export const MAX_DECODED_IMAGE_BYTES = 6 * 1024 * 1024;

const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_FAILURES = 10;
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

const authFailures = new Map<string, { count: number; resetAt: number }>();

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export function isRecord(value: unknown): value is Record<string, unknown> {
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

export function isSafeHttpUrlOrEmpty(value: unknown): boolean {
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

export function isSafeImageReference(value: unknown): boolean {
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

export function validateContentPayload(parsed: unknown): string | null {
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
      if (
        val !== undefined &&
        (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 100)
      ) {
        return `Each gallery slide ${axis} must be a number between 0 and 100.`;
      }
    }
  }

  return null;
}

/**
 * Strips cmsPasscode before persisting or serving content.json publicly on Cloudflare.
 */
export function sanitizePublicContent(parsed: Record<string, unknown>): Record<string, unknown> {
  const meta = isRecord(parsed.meta) ? { ...parsed.meta, cmsPasscode: '' } : parsed.meta;
  return { ...parsed, meta };
}

export function detectImageMimeFromBytes(
  bytes: Uint8Array,
): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  return null;
}

export function decodeBase64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(value: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) return null;
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (value.length % 4)) % 4);
  try {
    return decodeBase64ToBytes(padded);
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader: string | null): Record<string, string> {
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

async function getSessionHmacKey(env: CmsEnv): Promise<CryptoKey | null> {
  const rawSecret =
    env.CMS_SESSION_SECRET?.trim() ||
    (env.CMS_PASSCODE?.trim() ? `${env.CMS_PASSCODE.trim()}:mahliza-cms-session-v1` : '');
  if (!rawSecret) return null;

  const digest = await crypto.subtle.digest('SHA-256', textEncoder.encode(rawSecret));
  return crypto.subtle.importKey(
    'raw',
    digest,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

export async function verifyPasscodeConstantTime(
  candidate: string,
  expected: string,
): Promise<boolean> {
  const [candHash, expHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', textEncoder.encode(candidate)),
    crypto.subtle.digest('SHA-256', textEncoder.encode(expected)),
  ]);
  const a = new Uint8Array(candHash);
  const b = new Uint8Array(expHash);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export async function createSignedSessionToken(env: CmsEnv): Promise<string | null> {
  const key = await getSessionHmacKey(env);
  if (!key) return null;

  const payloadJson = JSON.stringify({
    v: 1,
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  });
  const payloadB64 = toBase64Url(textEncoder.encode(payloadJson));
  const sigBuf = await crypto.subtle.sign('HMAC', key, textEncoder.encode(payloadB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuf));
  return `${payloadB64}.${sigB64}`;
}

export async function isAuthenticatedRequest(request: Request, env: CmsEnv): Promise<boolean> {
  const key = await getSessionHmacKey(env);
  if (!key) return false;

  const token = parseCookies(request.headers.get('Cookie'))[SESSION_COOKIE_NAME];
  if (!token) return false;

  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  const sigBytes = fromBase64Url(sigB64);
  if (!sigBytes) return false;

  const validSig = await crypto.subtle.verify(
    'HMAC',
    key,
    sigBytes as BufferSource,
    textEncoder.encode(payloadB64),
  );
  if (!validSig) return false;

  const payloadBytes = fromBase64Url(payloadB64);
  if (!payloadBytes) return false;

  try {
    const parsed = JSON.parse(textDecoder.decode(payloadBytes)) as { v?: unknown; exp?: unknown };
    return parsed.v === 1 && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function buildSessionCookieHeader(request: Request, token: string, maxAge: number): string {
  const isHttps = new URL(request.url).protocol === 'https:';
  const parts = [
    `${SESSION_COOKIE_NAME}=${token}`,
    'HttpOnly',
    'Path=/api/cms',
    'SameSite=Strict',
    `Max-Age=${maxAge}`,
  ];
  if (isHttps) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function isSameOriginRequest(request: Request): boolean {
  const secFetchSite = request.headers.get('Sec-Fetch-Site');
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }

  const origin = request.headers.get('Origin');
  if (origin) {
    try {
      const requestOrigin = new URL(request.url).origin;
      if (new URL(origin).origin !== requestOrigin) {
        return false;
      }
    } catch {
      return false;
    }
  }

  return true;
}

export function requireJsonContentType(request: Request): boolean {
  const contentType = request.headers.get('Content-Type') ?? '';
  return contentType.toLowerCase().split(';')[0].trim() === 'application/json';
}

export async function readBoundedText(
  request: Request,
  maxBytes: number,
): Promise<{ ok: true; text: string } | { ok: false; status: number; error: string }> {
  const declaredLength = Number(request.headers.get('Content-Length') ?? '0');
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    return { ok: false, status: 413, error: 'Payload exceeds size limit.' };
  }

  try {
    const text = await request.text();
    if (textEncoder.encode(text).byteLength > maxBytes) {
      return { ok: false, status: 413, error: 'Payload exceeds size limit.' };
    }
    return { ok: true, text };
  } catch {
    return { ok: false, status: 400, error: 'Unable to read request body.' };
  }
}

export function getClientKey(request: Request): string {
  return request.headers.get('CF-Connecting-IP') ?? 'client';
}

export function checkAuthRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const record = authFailures.get(clientKey);
  if (!record || record.resetAt <= now) {
    authFailures.delete(clientKey);
    return { allowed: true, retryAfterSec: 0 };
  }
  if (record.count >= AUTH_MAX_FAILURES) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((record.resetAt - now) / 1000)) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordAuthFailure(clientKey: string): void {
  const now = Date.now();
  const record = authFailures.get(clientKey);
  if (!record || record.resetAt <= now) {
    authFailures.set(clientKey, { count: 1, resetAt: now + AUTH_WINDOW_MS });
    return;
  }
  record.count += 1;
}

export function clearAuthFailures(clientKey: string): void {
  authFailures.delete(clientKey);
}

export function applySecurityHeaders(headers: Headers): void {
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  headers.set(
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
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  applySecurityHeaders(headers);
  return new Response(JSON.stringify(data), { status, headers });
}
