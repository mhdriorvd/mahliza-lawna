import {
  buildSessionCookieHeader,
  isSameOriginRequest,
  jsonResponse,
} from '../../_shared/cms';
import type { CmsEnv, PagesFunction } from '../../_shared/types';

export const onRequestPost: PagesFunction<CmsEnv> = async ({ request }) => {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Cross-origin requests are not allowed.' }, 403);
  }

  return jsonResponse({ ok: true }, 200, {
    'Set-Cookie': buildSessionCookieHeader(request, '', 0),
  });
};
