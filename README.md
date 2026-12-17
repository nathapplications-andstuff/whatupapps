# WhatUpApps storefront

Steam-inspired catalog site for [whatupapps.com](https://whatupapps.com). The store lives at `/`; live apps stay on their own paths (e.g. `/BouncyRail`).

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

Other scripts:

```bash
npm test          # unit tests
npm run build     # production build → dist/
npm run preview   # preview the production build
```

## Add an app to the catalog

1. Keep the game/app source in its **own** project folder (do not copy it into this repo).
2. Add `apps/<slug>.json` using `apps/bouncy-rail.json` as a template.
3. Drop capsule/hero/screenshot media under `public/media/<slug>/`.
4. Set `urls.play` to the live path or absolute URL (example: `https://whatupapps.com/BouncyRail` or `/BouncyRail`).
5. Set `featured` / `carouselOrder` if it should appear in the hero carousel.
6. Run `npm test` and `npm run build`, then redeploy hosting when ready.

Catalog fields (minimum): `slug`, `title`, `tagline`, `description`, `status` (`live` | `coming-soon` | `hidden`), `urls.play`, `media`, `tags`, `featured`, `carouselOrder`, `releasedAt`.

## Firebase Hosting

Placeholders are already in place:

- `firebase.json` — hosts `dist/`, SPA rewrites for `/` and `/apps/**` only (so a future shared site can keep static `/BouncyRail` files without a catch-all wipe).
- `.firebaserc` — **TODO:** set `projects.default` to the real Firebase project id for whatupapps.com.

This machine currently lists Firebase projects `madxtreamsports` and `slipthispunch` only — **no whatupapps project id was available**, so deploy was not run.

When the project id is known:

```bash
# edit .firebaserc → replace TODO_SET_WHATUPAPPS_FIREBASE_PROJECT_ID
npm run build
firebase deploy --only hosting
```

**Caution:** if root store and `/BouncyRail` share one Hosting site, deploy the store in a way that does not delete the Bouncy Rail path (multi-site targets, or a combined public folder). Prefer documenting/wiring that before the first production deploy.

## First listing

- **Bouncy Rail** — featured + carousel — play URL `https://whatupapps.com/BouncyRail`
- Source lives separately (sibling folder `Documents\bouncy rail`); this store only links it.
