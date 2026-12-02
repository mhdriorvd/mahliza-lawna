import {
  isAuthenticatedRequest,
  isRecord,
  isSameOriginRequest,
  jsonResponse,
  MAX_CONTENT_BYTES,
  R2_CONTENT_KEY,
  readBoundedText,
  requireJsonContentType,
  sanitizePublicContent,
  validateContentPayload,
} from '../../_shared/cms';
import type { CmsEnv, PagesFunction } from '../../_shared/types';

export const onRequestGet: PagesFunction<CmsEnv> = async ({ request, env }) => {
  if (env.CMS_BUCKET) {
    try {
      const obj = await env.CMS_BUCKET.get(R2_CONTENT_KEY);
      if (obj) {
        const parsed = (await obj.json()) as unknown;
        if (isRecord(parsed)) {
          return jsonResponse(sanitizePublicContent(parsed), 200);
        }
      }
    } catch {
      // Fall through to bundled static seed content.json if R2 read fails.
    }
  }

  try {
    const seedUrl = new URL('/content.json', request.url);
    const seedRes = await env.ASSETS.fetch(seedUrl);
    if (!seedRes.ok) {
      return jsonResponse({ error: 'Published content.json was not found.' }, 404);
    }
    const parsed = (await seedRes.json()) as unknown;
    if (!isRecord(parsed)) {
      return jsonResponse({ error: 'Seed content.json is malformed.' }, 500);
    }
    return jsonResponse(sanitizePublicContent(parsed), 200);
  } catch {
    return jsonResponse({ error: 'Unable to load portfolio content.' }, 500);
  }
};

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
};
