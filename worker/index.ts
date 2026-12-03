import {
  applySecurityHeaders,
  buildSessionCookieHeader,
  checkAuthRateLimit,
  clearAuthFailures,
  createSignedSessionToken,
  decodeBase64ToBytes,
  detectImageMimeFromBytes,
  getClientKey,
  isAuthenticatedRequest,
  isRecord,
  isSafeHttpUrlOrEmpty,
  isSafeImageReference,
  isSameOriginRequest,
  jsonResponse,
  MAX_CONTENT_BYTES,
  MAX_DECODED_IMAGE_BYTES,
  MAX_UPLOAD_JSON_BYTES,
  R2_CONTENT_KEY,
  R2_UPLOAD_PREFIX,
  readBoundedText,
  recordAuthFailure,
  requireJsonContentType,
  sanitizePublicContent,
  SESSION_TTL_SECONDS,
  validateContentPayload,
  verifyPasscodeConstantTime,
} from '../functions/_shared/cms';
import type { CmsEnv } from '../functions/_shared/types';

const SAFE_UPLOAD_FILE_RE = /^[a-z0-9][a-z0-9._-]{0,120}\.(?:jpg|jpeg|png|webp)$/i;

function randomHex(byteCount: number): string {
  const bytes = new Uint8Array(byteCount);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function resolveMimeFromFilename(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

function resolveAbsoluteUrl(raw: string, base: string): string {
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  try {
    return new URL(raw, base).toString();
  } catch {
    return raw;
  }
}

async function readLiveContent(
  request: Request,
  env: CmsEnv,
): Promise<Record<string, unknown> | null> {
  if (env.CMS_BUCKET) {
    try {
      const obj = await env.CMS_BUCKET.get(R2_CONTENT_KEY);
      if (obj) {
        const parsed = (await obj.json()) as unknown;
        if (isRecord(parsed)) {
          return sanitizePublicContent(parsed);
        }
      }
    } catch {
      // Fall through to bundled static seed content.json below.
    }
  }

  try {
    const seedRes = await env.ASSETS.fetch(new URL('/content.json', request.url));
    if (!seedRes.ok) return null;
    const parsed = (await seedRes.json()) as unknown;
    return isRecord(parsed) ? sanitizePublicContent(parsed) : null;
  } catch {
    return null;
  }
}

async function handleStatus(request: Request, env: CmsEnv): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, { Allow: 'GET' });
  }
  const hasBucket = Boolean(env.CMS_BUCKET);
  const hasPasscode = Boolean(env.CMS_PASSCODE?.trim());
  const writable = hasBucket && hasPasscode;
  const authenticated = writable ? await isAuthenticatedRequest(request, env) : false;

  const missingConfig: string[] = [];
  if (!hasBucket) missingConfig.push('CMS_BUCKET (R2 binding)');
  if (!hasPasscode) missingConfig.push('CMS_PASSCODE (Secret)');

  return jsonResponse({
    writable,
    authenticated,
    envPasscodeManaged: true,
    storage: 'cloudflare-r2',
    ...(missingConfig.length > 0 ? { missingConfig } : {}),
  });
}

async function handleAuth(request: Request, env: CmsEnv): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, { Allow: 'POST' });
  }
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Cross-origin requests are not allowed.' }, 403);
  }
  if (!requireJsonContentType(request)) {
    return jsonResponse({ error: 'Content-Type must be application/json.' }, 415);
  }

  const expectedPasscode = env.CMS_PASSCODE?.trim();
  if (!expectedPasscode || !env.CMS_BUCKET) {
    return jsonResponse(
      {
        error:
          'Cloudflare CMS is not configured yet. Bind R2 bucket CMS_BUCKET and set CMS_PASSCODE secret in Cloudflare Settings.',
      },
      503,
    );
  }

  const clientKey = getClientKey(request);
  const limit = checkAuthRateLimit(clientKey);
  if (!limit.allowed) {
    return jsonResponse(
      { error: `Too many failed attempts. Try again in ${limit.retryAfterSec}s.` },
      429,
      { 'Retry-After': String(limit.retryAfterSec) },
    );
  }

  const body = await readBoundedText(request, 4096);
  if (!body.ok) {
    return jsonResponse({ error: body.error }, body.status);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(body.text);
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const candidate =
    isRecord(parsed) && typeof parsed.passcode === 'string' ? parsed.passcode.trim() : '';
  if (!candidate) {
    recordAuthFailure(clientKey);
    return jsonResponse({ error: 'Passcode is required.' }, 400);
  }

  const matched = await verifyPasscodeConstantTime(candidate, expectedPasscode);
  if (!matched) {
    recordAuthFailure(clientKey);
    return jsonResponse({ error: 'Incorrect passcode.' }, 401);
  }

  clearAuthFailures(clientKey);
  const token = await createSignedSessionToken(env);
  if (!token) {
    return jsonResponse({ error: 'Unable to initialize CMS session.' }, 500);
  }

  return jsonResponse({ ok: true }, 200, {
    'Set-Cookie': buildSessionCookieHeader(request, token, SESSION_TTL_SECONDS),
  });
}

async function handleLogout(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, { Allow: 'POST' });
  }
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Cross-origin requests are not allowed.' }, 403);
  }
  return jsonResponse({ ok: true }, 200, {
    'Set-Cookie': buildSessionCookieHeader(request, '', 0),
  });
}

async function handleContent(request: Request, env: CmsEnv): Promise<Response> {
  if (request.method === 'GET') {
    const content = await readLiveContent(request, env);
    if (!content) {
      return jsonResponse({ error: 'Published content.json was not found.' }, 404);
    }
    return jsonResponse(content, 200);
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, { Allow: 'GET, POST' });
  }
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Cross-origin requests are not allowed.' }, 403);
  }
  if (!requireJsonContentType(request)) {
    return jsonResponse({ error: 'Content-Type must be application/json.' }, 415);
  }
  if (!env.CMS_BUCKET) {
    return jsonResponse(
      { error: 'Cloudflare R2 bucket CMS_BUCKET is not bound to this Worker.' },
      503,
    );
  }
  if (!(await isAuthenticatedRequest(request, env))) {
    return jsonResponse({ error: 'CMS session required. Please unlock again.' }, 401);
  }

  const body = await readBoundedText(request, MAX_CONTENT_BYTES);
  if (!body.ok) {
    return jsonResponse({ error: body.error }, body.status);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(body.text);
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
  }

  const validationError = validateContentPayload(parsed);
  if (validationError) {
    return jsonResponse({ error: validationError }, 422);
  }

  const publicPayload = sanitizePublicContent(parsed as Record<string, unknown>);
  const serialized = `${JSON.stringify(publicPayload, null, 2)}\n`;

  try {
    await env.CMS_BUCKET.put(R2_CONTENT_KEY, serialized, {
      httpMetadata: {
        contentType: 'application/json; charset=utf-8',
        cacheControl: 'no-store',
      },
    });
    return jsonResponse({
      ok: true,
      message: 'Saved to Cloudflare R2 and updated live website.',
    });
  } catch {
    return jsonResponse({ error: 'Failed to save content to Cloudflare R2.' }, 500);
  }
}

async function handleUpload(request: Request, env: CmsEnv): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, { Allow: 'POST' });
  }
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Cross-origin requests are not allowed.' }, 403);
  }
  if (!requireJsonContentType(request)) {
    return jsonResponse({ error: 'Content-Type must be application/json.' }, 415);
  }
  if (!env.CMS_BUCKET) {
    return jsonResponse(
      { error: 'Cloudflare R2 bucket CMS_BUCKET is not bound to this Worker.' },
      503,
    );
  }
  if (!(await isAuthenticatedRequest(request, env))) {
    return jsonResponse({ error: 'CMS session required. Please unlock again.' }, 401);
  }

  const body = await readBoundedText(request, MAX_UPLOAD_JSON_BYTES);
  if (!body.ok) {
    return jsonResponse({ error: body.error }, body.status);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(body.text);
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
  }

  if (!isRecord(parsed) || typeof parsed.dataUrl !== 'string') {
    return jsonResponse({ error: 'Missing image data.' }, 400);
  }

  const match = parsed.dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return jsonResponse({ error: 'Only JPEG, PNG, and WebP images are supported.' }, 422);
  }

  const declaredMime = match[1];
  let bytes: Uint8Array;
  try {
    bytes = decodeBase64ToBytes(match[2]);
  } catch {
    return jsonResponse({ error: 'Malformed base64 image payload.' }, 400);
  }

  if (bytes.byteLength === 0 || bytes.byteLength > MAX_DECODED_IMAGE_BYTES) {
    return jsonResponse({ error: 'Image must be between 1 byte and 6 MB.' }, 413);
  }

  const detectedMime = detectImageMimeFromBytes(bytes);
  if (detectedMime !== declaredMime) {
    return jsonResponse(
      { error: 'File content does not match the declared JPEG, PNG, or WebP format.' },
      422,
    );
  }

  const ext =
    detectedMime === 'image/png' ? '.png' : detectedMime === 'image/webp' ? '.webp' : '.jpg';
  const rawName = typeof parsed.filename === 'string' ? parsed.filename : 'photo';
  const leafName = rawName.split(/[\\/]/).pop() ?? 'photo';
  const rawBase = leafName.replace(/\.[^.]+$/, '');
  const safeBase =
    rawBase
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'photo';
  const finalName = `${safeBase}-${Date.now()}-${randomHex(4)}${ext}`;
  const objectKey = `${R2_UPLOAD_PREFIX}${finalName}`;

  try {
    await env.CMS_BUCKET.put(objectKey, bytes, {
      httpMetadata: {
        contentType: detectedMime,
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });
    return jsonResponse({ ok: true, url: `/images/uploads/${finalName}` }, 200);
  } catch {
    return jsonResponse({ error: 'Failed to store uploaded image in Cloudflare R2.' }, 500);
  }
}

async function handleUploadedMedia(
  request: Request,
  env: CmsEnv,
  filename: string,
): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  if (!SAFE_UPLOAD_FILE_RE.test(filename) || filename.includes('..')) {
    return new Response('Not found', { status: 404 });
  }
  if (!env.CMS_BUCKET) {
    return new Response('Storage unavailable', { status: 503 });
  }

  const objectKey = `${R2_UPLOAD_PREFIX}${filename}`;
  if (request.method === 'HEAD') {
    const headObj = await env.CMS_BUCKET.head(objectKey);
    if (!headObj) return new Response('Not found', { status: 404 });
    const headers = new Headers();
    headObj.writeHttpMetadata(headers);
    if (!headers.get('Content-Type')) {
      headers.set('Content-Type', resolveMimeFromFilename(filename));
    }
    headers.set('ETag', headObj.httpEtag);
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('X-Content-Type-Options', 'nosniff');
    return new Response(null, { status: 200, headers });
  }

  const object = await env.CMS_BUCKET.get(objectKey);
  if (!object) {
    return new Response('Not found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  if (!headers.get('Content-Type')) {
    headers.set('Content-Type', resolveMimeFromFilename(filename));
  }
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('X-Content-Type-Options', 'nosniff');

  if (request.headers.get('If-None-Match') === object.httpEtag) {
    return new Response(null, { status: 304, headers });
  }

  return new Response(object.body, { status: 200, headers });
}

async function rewriteHtmlMeta(
  response: Response,
  request: Request,
  env: CmsEnv,
): Promise<Response> {
  if (!env.CMS_BUCKET) return response;

  try {
    const obj = await env.CMS_BUCKET.get(R2_CONTENT_KEY);
    if (!obj) return response;
    const parsed = (await obj.json()) as unknown;
    if (!isRecord(parsed) || !isRecord(parsed.meta)) return response;

    const meta = parsed.meta;
    const url = new URL(request.url);
    const title = typeof meta.siteTitle === 'string' ? meta.siteTitle.trim() : '';
    const description =
      typeof meta.siteDescription === 'string' ? meta.siteDescription.trim() : '';
    const fullName =
      typeof meta.fullName === 'string' && meta.fullName.trim()
        ? meta.fullName.trim()
        : 'Portfolio';
    const siteUrl =
      typeof meta.siteUrl === 'string' && isSafeHttpUrlOrEmpty(meta.siteUrl)
        ? meta.siteUrl.trim()
        : '';
    const rawOgImage =
      typeof meta.ogImage === 'string' && isSafeImageReference(meta.ogImage)
        ? meta.ogImage.trim()
        : '';
    const baseOrigin = siteUrl || url.origin;
    const ogImage = rawOgImage ? resolveAbsoluteUrl(rawOgImage, baseOrigin) : '';

    // Preload custom Google Fonts chosen in CMS so typography loads at first paint without flash.
    const fontRe = /^[A-Za-z0-9 ]{2,48}$/;
    let customFontsHref = '';
    if (isRecord(parsed.theme)) {
      const displayFont =
        typeof parsed.theme.displayFont === 'string' && fontRe.test(parsed.theme.displayFont.trim())
          ? parsed.theme.displayFont.trim()
          : '';
      const bodyFont =
        typeof parsed.theme.bodyFont === 'string' && fontRe.test(parsed.theme.bodyFont.trim())
          ? parsed.theme.bodyFont.trim()
          : '';
      const families = Array.from(new Set([displayFont, bodyFont].filter(Boolean)));
      const isDefaultOnly =
        families.length === 2 &&
        families.includes('Plus Jakarta Sans') &&
        families.includes('DM Sans');
      if (families.length > 0 && !isDefaultOnly) {
        const query = families
          .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@400;500;600;700;800`)
          .join('&');
        customFontsHref = `https://fonts.googleapis.com/css2?${query}&display=swap`;
      }
    }

    return new HTMLRewriter()
      .on('head', {
        element(el) {
          if (customFontsHref) {
            el.append(`<link id="portfolio-theme-fonts" rel="stylesheet" href="${customFontsHref}" />`, {
              html: true,
            });
          }
        },
      })
      .on('title', {
        element(el) {
          if (title) el.setInnerContent(title);
        },
      })
      .on('meta', {
        element(el) {
          const name = el.getAttribute('name');
          const property = el.getAttribute('property');

          if (
            (name === 'description' ||
              property === 'og:description' ||
              name === 'twitter:description') &&
            description
          ) {
            el.setAttribute('content', description);
          } else if ((property === 'og:title' || name === 'twitter:title') && title) {
            el.setAttribute('content', title);
          } else if ((property === 'og:image' || name === 'twitter:image') && ogImage) {
            el.setAttribute('content', ogImage);
          } else if (property === 'og:image:alt') {
            el.setAttribute('content', `${fullName} portfolio preview`);
          } else if (property === 'og:url' && siteUrl) {
            el.setAttribute('content', siteUrl);
          }
        },
      })
      .transform(response);
  } catch {
    return response;
  }
}

export default {
  async fetch(request: Request, env: CmsEnv): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (pathname === '/api/cms/status') {
      return handleStatus(request, env);
    }
    if (pathname === '/api/cms/auth') {
      return handleAuth(request, env);
    }
    if (pathname === '/api/cms/logout') {
      return handleLogout(request);
    }
    if (pathname === '/api/cms/content') {
      return handleContent(request, env);
    }
    if (pathname === '/api/cms/upload') {
      return handleUpload(request, env);
    }
    if (pathname.startsWith('/api/cms/')) {
      return jsonResponse({ error: 'Unknown CMS endpoint.' }, 404);
    }

    if (pathname.startsWith('/images/uploads/')) {
      const filename = pathname.slice('/images/uploads/'.length);
      return handleUploadedMedia(request, env, filename);
    }

    // Never expose any fallback cmsPasscode when /content.json is requested directly.
    if (pathname === '/content.json' && request.method === 'GET') {
      const content = await readLiveContent(request, env);
      if (!content) {
        return jsonResponse({ error: 'Published content.json was not found.' }, 404);
      }
      return jsonResponse(content, 200);
    }

    let assetResponse = await env.ASSETS.fetch(request);

    // Ensure SPA navigation routes like /admin serve index.html cleanly.
    const hasFileExtension = /\.[a-z0-9]+$/i.test(pathname);
    if (assetResponse.status === 404 && request.method === 'GET' && !hasFileExtension) {
      const indexResponse = await env.ASSETS.fetch(new URL('/index.html', url));
      assetResponse = new Response(indexResponse.body, {
        status: 200,
        headers: new Headers(indexResponse.headers),
      });
    }

    const contentType = assetResponse.headers.get('Content-Type') ?? '';
    if (request.method === 'GET' && contentType.includes('text/html')) {
      assetResponse = await rewriteHtmlMeta(assetResponse, request, env);
    }

    const headers = new Headers(assetResponse.headers);
    applySecurityHeaders(headers);

    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    });
  },
};
