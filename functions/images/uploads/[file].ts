import { R2_UPLOAD_PREFIX } from '../../_shared/cms';
import type { CmsEnv, PagesFunction } from '../../_shared/types';

const SAFE_UPLOAD_FILE_RE = /^[a-z0-9][a-z0-9._-]{0,120}\.(?:jpg|jpeg|png|webp)$/i;

function resolveMimeFromFilename(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

export const onRequestGet: PagesFunction<CmsEnv, { file: string }> = async ({
  request,
  env,
  params,
}) => {
  const filename = typeof params.file === 'string' ? params.file : '';
  if (!SAFE_UPLOAD_FILE_RE.test(filename) || filename.includes('..')) {
    return new Response('Not found', { status: 404 });
  }
  if (!env.CMS_BUCKET) {
    return new Response('Storage unavailable', { status: 503 });
  }

  const object = await env.CMS_BUCKET.get(`${R2_UPLOAD_PREFIX}${filename}`);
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
};

export const onRequestHead: PagesFunction<CmsEnv, { file: string }> = async ({ env, params }) => {
  const filename = typeof params.file === 'string' ? params.file : '';
  if (!SAFE_UPLOAD_FILE_RE.test(filename) || filename.includes('..')) {
    return new Response(null, { status: 404 });
  }
  if (!env.CMS_BUCKET) {
    return new Response(null, { status: 503 });
  }

  const object = await env.CMS_BUCKET.head(`${R2_UPLOAD_PREFIX}${filename}`);
  if (!object) {
    return new Response(null, { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  if (!headers.get('Content-Type')) {
    headers.set('Content-Type', resolveMimeFromFilename(filename));
  }
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('X-Content-Type-Options', 'nosniff');

  return new Response(null, { status: 200, headers });
};
