# Mahliza Lawna Sembiring | Portfolio Website

Personal portfolio website built with React 19, Vite 6, TypeScript, Tailwind CSS v4, GSAP ScrollTrigger, Lenis smooth scroll, and a built-in JSON-driven CMS with live **Cloudflare Pages + R2** persistence.

## Features

- Responsive editorial layout across desktop, tablet, and mobile viewports
- GSAP ScrollTrigger choreography, pointer-reactive card motion, and Lenis smooth scrolling (respects `prefers-reduced-motion`)
- Dynamic Experience section with customizable filter categories, adaptive card grid, and expandable responsibilities
- Continuous 60fps staggered `5:6` Gallery marquee with Pause/Play control, direct drag-to-pan framing in CMS, and 100% uncropped Lightbox preview
- Built-in Admin CMS at `/admin` (lazy-loaded) to edit Hero, CV URL, SEO/OG share preview, Footer visibility toggle, Personal profile, Education & University Logos, Experience, Gallery, and Contact/LinkedIn links

## Local Development

```bash
npm install
npm run dev
```

- Portfolio: `http://127.0.0.1:5173/`
- Admin CMS: `http://127.0.0.1:5173/admin`

### Local CMS Security

- Dev and preview servers bind explicitly to loopback (`127.0.0.1`) and attach HTTP security headers (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`).
- Mutating CMS endpoints (`/api/cms/content`, `/api/cms/upload`) require a server-verified `HttpOnly; SameSite=Strict` session cookie obtained via `/api/cms/auth`, enforce same-origin checks, require `application/json`, validate content schemas, verify binary magic bytes on image uploads, and write atomically.
- To override the default local CMS passcode (`mahliza2026` in `public/content.json`), copy `.env.example` to `.env.local` and set `CMS_PASSCODE`.

## Deploy to Cloudflare Pages + R2 (Live CMS via GitHub)

This project includes Cloudflare Pages Functions (`functions/`) so edits and image uploads made at `/admin` persist directly to **Cloudflare R2** and go live immediately without rebuilding.

1. **Push project to GitHub:**
   Commit and push this repository to your GitHub account.
2. **Create an R2 Bucket in Cloudflare:**
   - Open Cloudflare Dashboard -> **R2 Object Storage** -> **Create bucket**.
   - Name the bucket `mahliza-portfolio-cms` (or any name you prefer).
3. **Create a Cloudflare Pages Project from GitHub:**
   - Open **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**.
   - Select your repository.
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. **Bind R2 Bucket (`CMS_BUCKET`):**
   - Go to your Pages project -> **Settings** -> **Bindings** -> **Add** -> **R2 bucket**.
   - **Variable name:** `CMS_BUCKET`
   - **R2 bucket:** `mahliza-portfolio-cms` (set for both Production and Preview if desired).
5. **Add CMS Secrets (Environment Variables):**
   - Go to **Settings** -> **Variables and Secrets** -> **Add** (choose type **Secret**):
     - `CMS_PASSCODE`: your private admin password for `/admin` (never stored in public JSON).
     - `CMS_SESSION_SECRET`: a long random secret string (32+ characters) used to sign `HttpOnly; Secure; SameSite=Strict` session cookies.
6. **Trigger a Redeploy:**
   - Open **Deployments** -> **Retry deployment** (so the new R2 binding and secrets take effect).
   - Visit `https://<your-project>.pages.dev/admin`, unlock with `CMS_PASSCODE`, edit content or upload images, and click **Save Changes**.

### How Live Data & Social Previews Work on Cloudflare

- Saved JSON lives in R2 at `cms/content.json` (with `cmsPasscode` stripped automatically). Until the first save, the site seamlessly serves the repo's initial `public/content.json`.
- Uploaded photos are stored in R2 under `uploads/*` and served via `/images/uploads/<filename>` with immutable CDN caching.
- `functions/_middleware.ts` injects the latest `og:title`, `og:description`, and `og:image` from R2 directly into HTML via Cloudflare `HTMLRewriter`, and handles SPA routing so `/admin` never returns 404.

## Production Build Verification

```bash
npm run build
npm run preview
```
