# Mahliza Lawna Sembiring | Portfolio Website

Personal portfolio website built with React, Vite, TypeScript, Tailwind CSS, GSAP ScrollTrigger, Lenis smooth scroll, and a built-in JSON-driven CMS.

## Features

- Responsive organic editorial layout across desktop, tablet, and mobile viewports
- GSAP ScrollTrigger choreography, pointer-reactive card motion, and Lenis smooth scrolling (respects `prefers-reduced-motion`)
- Dynamic Experience section with customizable filter categories, adaptive card grid, and expandable responsibilities
- Interactive Gallery slider with edge-to-edge full-photo Lightbox and dynamic descriptions
- Built-in Admin CMS at `/admin` to edit Hero, icons, Google Drive CV URL, Personal profile, Education, Experience categories & roles, Gallery slides, and Contact links

## Local Development

```bash
npm install
npm run dev
```

- Portfolio: `http://127.0.0.1:5173/`
- Admin CMS: `http://127.0.0.1:5173/admin`

In local development, clicking **Save Changes** in `/admin` writes directly to `public/content.json`, and image uploads save to `public/images/`.

## Production Build

```bash
npm run build
npm run preview
```

For static hosting (Vercel, Netlify, GitHub Pages), export `content.json` from `/admin` -> **Publish & Backup**, replace `public/content.json`, and redeploy.
