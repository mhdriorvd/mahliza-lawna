import { isAuthenticatedRequest, jsonResponse } from '../../_shared/cms';
import type { CmsEnv, PagesFunction } from '../../_shared/types';

export const onRequestGet: PagesFunction<CmsEnv> = async ({ request, env }) => {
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
};
