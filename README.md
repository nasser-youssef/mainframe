# MAINFRAME(R) - hero landing page

Full-screen hero for a creative agency. React + TypeScript + Vite + Tailwind CSS.

## Run

```bash
npm install
npm run dev      # http://localhost:5173/mainframe/
npm run build    # -> dist/
```

## Deploy

GitHub Pages, built output served from the `gh-pages` branch. Build, copy `dist/`
to the root of an orphan `gh-pages` branch, push.

## Background video

The brief specified a third-party CloudFront mp4. That URL answers 403 AccessDenied
(checked from two independent networks and from a browser session), so the page falls
back to `public/hero-fallback.mp4`, a bundled clip generated locally for this repo.

- First source tried: the brief's CloudFront URL (kept in `src/components/VideoBackground.tsx`).
- On a media error the element swaps to the bundled clip, so the hero is never an empty black box.
- To use a different clip, replace `public/hero-fallback.mp4` or point `BRIEF_VIDEO_SRC`
  at a URL you control. Keep it short and encode with a short GOP (`-g 12`) so scrubbing stays responsive.

## Fonts

Helvetica Now Display is loaded from OnlineWebFonts in `index.html` (CC BY 4.0, credit in the markup).
Self-host the files if you get a licence.
