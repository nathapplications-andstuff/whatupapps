# Do not deploy this storefront with Firebase

The WhatUpApps **store** is hosted on **GitHub Pages** (see `README.md` and `.github/workflows/deploy-pages.yml`).

`firebase.json` and `.firebaserc` remain only as soft-deprecated placeholders. They are **not** the production hosting path for this repo.

- Do **not** run `firebase deploy` from this directory for the store.
- Do **not** create a Firebase project just to host this catalog.
- Firebase is fine later **inside app repos** that need Firebase services.

`/BouncyRail` and `/SlipThisPunch` are static content under `public/BouncyRail/` and `public/SlipThisPunch/` on this same GitHub Pages deploy. Do not host or overwrite them via Firebase (the Android APK still ships from GitHub Releases).
