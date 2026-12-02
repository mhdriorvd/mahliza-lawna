import {
  applySecurityHeaders,
  isRecord,
  isSafeHttpUrlOrEmpty,
  isSafeImageReference,
  R2_CONTENT_KEY,
} from './_shared/cms';
import type { CmsEnv, PagesFunction } from './_shared/types';

function resolveAbsoluteUrl(raw: string, base: string): string {
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  try {
    return new URL(raw, base).toString();
  } catch {
    return raw;
  }
}

export const onRequest: PagesFunction<CmsEnv> = async (context) => {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const pathname = url.pathname;

  // Let API routes and uploaded R2 media run directly without HTML rewriting.
  if (pathname.startsWith('/api/') || pathname.startsWith('/images/uploads/')) {
    return next();
  }

  let response = await next();

  // SPA fallback so refreshing /admin never returns 404 on Cloudflare Pages.
  const hasFileExtension = /\.[a-z0-9]+$/i.test(pathname);
  if (response.status === 404 && request.method === 'GET' && !hasFileExtension) {
    const indexResponse = await env.ASSETS.fetch(new URL('/index.html', url));
    response = new Response(indexResponse.body, {
      status: 200,
      headers: new Headers(indexResponse.headers),
    });
  }

  const contentType = response.headers.get('Content-Type') ?? '';

  // Inject live SEO / Open Graph tags from Cloudflare R2 directly into HTML for social crawlers.
  if (request.method === 'GET' && contentType.includes('text/html') && env.CMS_BUCKET) {
    try {
      const obj = await env.CMS_BUCKET.get(R2_CONTENT_KEY);
      if (obj) {
        const parsed = (await obj.json()) as unknown;
        if (isRecord(parsed) && isRecord(parsed.meta)) {
          const meta = parsed.meta;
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

          response = new HTMLRewriter()
            .on('title', {
              element(el) {
                if (title) el.setInnerContent(title);
              },
            })
            .on('meta', {
              element(el) {
                const name = el.getAttribute('name');
                const property = el.getAttribute('property');

                if ((name === 'description' || property === 'og:description' || name === 'twitter:description') && description) {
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
        }
      }
    } catch {
      // Serve original static HTML if R2 metadata lookup fails.
    }
  }

  const securedHeaders = new Headers(response.headers);
  applySecurityHeaders(securedHeaders);
  if (pathname === '/content.json') {
    securedHeaders.set('Cache-Control', 'no-store');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: securedHeaders,
  });
};
