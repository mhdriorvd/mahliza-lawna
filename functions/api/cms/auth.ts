import {
  buildSessionCookieHeader,
  checkAuthRateLimit,
  clearAuthFailures,
  createSignedSessionToken,
  getClientKey,
  isRecord,
  isSameOriginRequest,
  jsonResponse,
  readBoundedText,
  recordAuthFailure,
  requireJsonContentType,
  SESSION_TTL_SECONDS,
  verifyPasscodeConstantTime,
} from '../../_shared/cms';
import type { CmsEnv, PagesFunction } from '../../_shared/types';

export const onRequestPost: PagesFunction<CmsEnv> = async ({ request, env }) => {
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
          'Cloudflare CMS is not configured yet. Bind R2 bucket CMS_BUCKET and set CMS_PASSCODE secret in Cloudflare Pages.',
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

  const candidate = isRecord(parsed) && typeof parsed.passcode === 'string' ? parsed.passcode.trim() : '';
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
};
