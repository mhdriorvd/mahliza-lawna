import {
  decodeBase64ToBytes,
  detectImageMimeFromBytes,
  isAuthenticatedRequest,
  isRecord,
  isSameOriginRequest,
  jsonResponse,
  MAX_DECODED_IMAGE_BYTES,
  MAX_UPLOAD_JSON_BYTES,
  R2_UPLOAD_PREFIX,
  readBoundedText,
  requireJsonContentType,
} from '../../_shared/cms';
import type { CmsEnv, PagesFunction } from '../../_shared/types';

function randomHex(byteCount: number): string {
  const bytes = new Uint8Array(byteCount);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export const onRequestPost: PagesFunction<CmsEnv> = async ({ request, env }) => {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Cross-origin requests are not allowed.' }, 403);
  }
  if (!requireJsonContentType(request)) {
    return jsonResponse({ error: 'Content-Type must be application/json.' }, 415);
  }
  if (!env.CMS_BUCKET) {
    return jsonResponse(
      { error: 'Cloudflare R2 bucket CMS_BUCKET is not bound to this Pages project.' },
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
};
