# WhatUpApps storefront

Steam-inspired catalog site for [whatupapps.com](https://whatupapps.com). The store lives at `/`; live apps stay on their own paths (e.g. `/BouncyRail`).

**Hosting:** this storefront is built and published with **GitHub Actions → GitHub Pages** (`dist/`). Firebase is **not** used to host the store; keep Firebase for individual apps that need it later.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

Other scripts:

```bash
npm test          # unit tests
npm run build     # production build → dist/ (+ 404.html SPA fallback for Pages)
npm run preview   # preview the production build
```

## GitHub hosting

On every push to `main` or `master` (and via **Actions → Deploy storefront to GitHub Pages → Run workflow**):

1. `npm ci`
2. `npm test`
3. `npm run build` → `dist/`
4. Publish `dist/` to GitHub Pages

Workflow: [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)

Custom domain file: [`public/CNAME`](public/CNAME) → `whatupapps.com` (copied into `dist/` on build).

### DNS for whatupapps.com (do this yourself — agents will not change DNS)

Point the domain at GitHub Pages (apex + optional `www`):

| Record | Host | Value |
|--------|------|--------|
| **A** | `@` (apex) | `185.199.108.153` |
| **A** | `@` | `185.199.109.153` |
| **A** | `@` | `185.199.110.153` |
| **A** | `@` | `185.199.111.153` |
| **AAAA** | `@` | `2606:50c0:8000::153` |
| **AAAA** | `@` | `2606:50c0:8001::153` |
| **AAAA** | `@` | `2606:50c0:8002::153` |
| **AAAA** | `@` | `2606:50c0:8003::153` |
| **CNAME** (optional) | `www` | `<github-user>.github.io` |

Then in the GitHub repo: **Settings → Pages → Custom domain** → `whatupapps.com` → enable **Enforce HTTPS** after DNS propagates.

Until DNS is updated, the store is also available at the default Pages URL shown under **Settings → Pages** (or the deploy job’s environment URL).

**Live Pages URL (until DNS):** https://nathapplications-andstuff.github.io/whatupapps/  
Repo is **public** under `nathapplications-andstuff` so Free-plan Pages works. Custom domain `whatupapps.com` is prepared via `public/CNAME` — point DNS when ready (see table above).

### Bouncy Rail on Pages

Static site ships from [`public/BouncyRail/`](public/BouncyRail/) → **`/BouncyRail/`** on the same Pages deploy as the store.

| URL | Notes |
|-----|--------|
| https://nathapplications-andstuff.github.io/whatupapps/BouncyRail/ | Live once this branch is on `master` |
| https://whatupapps.com/BouncyRail/ | Same path after DNS points at Pages |

Authoritative source remains `Documents\bouncy rail`. Re-copy into `public/BouncyRail/` when updating (exclude `node_modules`, `server/`, `data/`, `_serve.mjs`, `.env.local`, `tests/`). Account/order **API** needs the local Node server; it is not Firebase and is not on Pages.

Store capsule/hero art lives under [`public/media/bouncy-rail/`](public/media/bouncy-rail/) (real rider-scene PNGs + brand logo/favicon).

### Slip This Punch

**Play / store CTAs** go to the product domain: **https://slipthispunch.com/** (not `/SlipThisPunch/` on this store).

An optional mirror still exists under [`public/SlipThisPunch/`](public/SlipThisPunch/) on Pages, but it is **not** the catalog play link. Android APK remains on GitHub Releases for the `slip-this-punch` repo.

### Wooden park scan on Pages

Self-contained HTML (embedded GLB + JPEG texture; Three.js from CDN) ships from [`public/WoodenParkScan/`](public/WoodenParkScan/) → **`/WoodenParkScan/`** on the same Pages deploy.

| URL | Notes |
|-----|--------|
| https://nathapplications-andstuff.github.io/whatupapps/WoodenParkScan/ | Live once this branch is on `master` |
| https://whatupapps.com/WoodenParkScan/ | Same path after DNS points at Pages |

Store capsule/hero art is cropped from the scan texture under [`public/media/wooden-park-scan/`](public/media/wooden-park-scan/).

### PhingPhong on Pages

Two-phone motion ping-pong (PeerJS + QR + DeviceMotion) ships from [`public/PhingPhong/`](public/PhingPhong/) → **`/PhingPhong/`** on the same Pages deploy.

| URL | Notes |
|-----|--------|
| https://nathapplications-andstuff.github.io/whatupapps/PhingPhong/ | Live once this branch is on `master` |
| https://whatupapps.com/PhingPhong/ | Same path after DNS points at Pages |

Needs HTTPS (for sensors) and CDN egress for PeerJS / QRCode. Store art under [`public/media/phing-phong/`](public/media/phing-phong/).

### Snake 3D on Pages

Self-contained canvas Snake in free-flight 3D ships from [`public/Snake3D/`](public/Snake3D/) → **`/Snake3D/`** on the same Pages deploy (includes local demo video).

| URL | Notes |
|-----|--------|
| https://nathapplications-andstuff.github.io/whatupapps/Snake3D/ | Live once this branch is on `master` |
| https://whatupapps.com/Snake3D/ | Same path after DNS points at Pages |

Store art under [`public/media/snake-3d/`](public/media/snake-3d/).

### Les Agrognomes on Pages

Self-contained pixel agronomy adventure ships from [`public/Agrognomes/`](public/Agrognomes/) → **`/Agrognomes/`**.

| URL | Notes |
|-----|--------|
| https://nathapplications-andstuff.github.io/whatupapps/Agrognomes/ | Live once this branch is on `master` |
| https://whatupapps.com/Agrognomes/ | Same path after DNS points at Pages |

Store art under [`public/media/agrognomes/`](public/media/agrognomes/).

### Électron · Cyberdéfense on Pages

Self-contained pixel cyber defence adventure ships from [`public/Electron/`](public/Electron/) → **`/Electron/`**.

| URL | Notes |
|-----|--------|
| https://nathapplications-andstuff.github.io/whatupapps/Electron/ | Live once this branch is on `master` |
| https://whatupapps.com/Electron/ | Same path after DNS points at Pages |

Store art under [`public/media/electron/`](public/media/electron/).

### La Note voyageuse on Pages

Self-contained pixel music theory adventure ships from [`public/LaNoteVoyageuse/`](public/LaNoteVoyageuse/) → **`/LaNoteVoyageuse/`**. The upload filename was `music.html`; the live path uses the in-app title.

| URL | Notes |
|-----|--------|
| https://nathapplications-andstuff.github.io/whatupapps/LaNoteVoyageuse/ | Live once this branch is on `master` |
| https://whatupapps.com/LaNoteVoyageuse/ | Same path after DNS points at Pages |

Store art under [`public/media/la-note-voyageuse/`](public/media/la-note-voyageuse/).

## Store Back control (required on hosted apps)

Every app hosted under this Pages site must include the shared **← Store** control so players can return to the catalog home (`https://whatupapps.com/`, or `/whatupapps/` on the github.io URL).

1. Keep using the shared script: [`public/shared/store-back.js`](public/shared/store-back.js).
2. In the app entry `index.html` (and any other top-level play HTML), add:

```html
<script src="../shared/store-back.js" defer></script>
```

(Use `../../shared/store-back.js` from one nesting level deeper, e.g. `SlipThisPunch/app/`.)

Do **not** invent placeholder apps; only real hosted paths get this control.

## Add an app to the catalog


1. Prefer keeping large app sources in their own folder; for apps hosted on this Pages site, also place static files under `public/<AppPath>/` (see Bouncy Rail).
2. Add `apps/<slug>.json` using `apps/bouncy-rail.json` as a template.
3. Drop capsule/hero/screenshot media under `public/media/<slug>/`.
4. Set `urls.play` to the live path or absolute URL (example: `https://whatupapps.com/BouncyRail` or `/BouncyRail`).
5. Set `featured` / `carouselOrder` if it should appear in the hero carousel.
6. Include the [Store Back control](#store-back-control-required-on-hosted-apps) on the hosted entry HTML.
7. Run `npm test` and `npm run build`, then push to `main`/`master` (Pages redeploys the store).

Catalog fields (minimum): `slug`, `title`, `tagline`, `description`, `status` (`live` | `coming-soon` | `hidden`), `urls.play`, `media`, `tags`, `featured`, `carouselOrder`, `releasedAt`.

## Firebase (optional — apps only, not this store)

`firebase.json` and `.firebaserc` are **legacy placeholders** from an earlier plan. **Do not** `firebase deploy` this storefront — that could conflict with GitHub Pages.

Use Firebase later only for **individual apps** that need Auth, Firestore, etc. Bouncy Rail’s current backend is local Node + SQLite (`_serve.mjs`), not Firebase; its static front is on GitHub Pages under `/BouncyRail`.

## Catalog policy

List **only real apps you own**. Never invent placeholder / “coming soon” titles (e.g. fake carousel filler) to pad the store. Carousel chrome stays visible even with a single real slide.

## Listings

- **Bouncy Rail** — featured + carousel — play URL `https://whatupapps.com/BouncyRail` (static files in `public/BouncyRail/`; source `Documents\bouncy rail`)
- **Slip This Punch** — featured + carousel — play URL `https://slipthispunch.com/`
- **Wooden park scan** — featured + carousel — play URL `https://whatupapps.com/WoodenParkScan` (static files in `public/WoodenParkScan/`)
- **PhingPhong** — featured + carousel — play URL `https://whatupapps.com/PhingPhong` (static files in `public/PhingPhong/`)
- **Snake 3D** — featured + carousel — play URL `https://whatupapps.com/Snake3D` (static files in `public/Snake3D/`)
- **Les Agrognomes** — featured + carousel — play URL `https://whatupapps.com/Agrognomes` (static files in `public/Agrognomes/`)
- **Électron · Cyberdéfense** — featured + carousel — play URL `https://whatupapps.com/Electron` (static files in `public/Electron/`)
- **La Note voyageuse** — featured + carousel — play URL `https://whatupapps.com/LaNoteVoyageuse` (static files in `public/LaNoteVoyageuse/`)
