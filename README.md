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
Repo is **public** under `nathapplications-andstuff` so Free-plan Pages works. Custom domain `whatupapps.com` is prepared via `public/CNAME` — point DNS when ready (see table above); do not wipe live `/BouncyRail`.

**Do not** wipe or redeploy live `/BouncyRail` from this repo. That path is a separate app deploy; this store only links to it.

## Add an app to the catalog

1. Keep the game/app source in its **own** project folder (do not copy it into this repo).
2. Add `apps/<slug>.json` using `apps/bouncy-rail.json` as a template.
3. Drop capsule/hero/screenshot media under `public/media/<slug>/`.
4. Set `urls.play` to the live path or absolute URL (example: `https://whatupapps.com/BouncyRail` or `/BouncyRail`).
5. Set `featured` / `carouselOrder` if it should appear in the hero carousel.
6. Run `npm test` and `npm run build`, then push to `main`/`master` (Pages redeploys the store).

Catalog fields (minimum): `slug`, `title`, `tagline`, `description`, `status` (`live` | `coming-soon` | `hidden`), `urls.play`, `media`, `tags`, `featured`, `carouselOrder`, `releasedAt`.

## Firebase (optional — apps only, not this store)

`firebase.json` and `.firebaserc` are **legacy placeholders** from an earlier plan. **Do not** `firebase deploy` this storefront — that could conflict with GitHub Pages and risk overwriting paths like `/BouncyRail` on a shared Firebase Hosting site.

Use Firebase later only for **individual apps** that need Auth, Firestore, Hosting under their own project/path, etc. When that happens, configure Firebase **inside the app’s own repo**, not by deploying this catalog site.

## First listing

- **Bouncy Rail** — featured + carousel — play URL `https://whatupapps.com/BouncyRail`
- Source lives separately (sibling folder `Documents\bouncy rail`); this store only links it.
