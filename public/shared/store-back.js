/**
 * WhatUpApps store Back control for hosted apps.
 * Include from each app entry HTML: <script src="../shared/store-back.js" defer></script>
 */
(function (global) {
  'use strict';

  var STORE_CANONICAL = 'https://whatupapps.com/';
  var ATTR = 'data-whatupapps-store-back';

  /**
   * Resolve store home for the current host.
   * Custom domain → `/`; GitHub Pages project site → `/{repo}/`; else canonical URL.
   * @param {{ hostname?: string, pathname?: string } | null | undefined} loc
   * @returns {string}
   */
  function storeHomeHref(loc) {
    var host = '';
    var path = '/';
    try {
      host = String((loc && loc.hostname) || (global.location && global.location.hostname) || '');
      path = String((loc && loc.pathname) || (global.location && global.location.pathname) || '/');
    } catch (_) {
      return STORE_CANONICAL;
    }

    if (host === 'whatupapps.com' || host === 'www.whatupapps.com') {
      return '/';
    }

    if (/\.github\.io$/i.test(host)) {
      var parts = path.replace(/\\/g, '/').split('/').filter(Boolean);
      if (parts.length) {
        return '/' + parts[0] + '/';
      }
      return '/';
    }

    // Local Vite preview / static server: apps sit next to the store at site root.
    if (/^localhost$|^127\.0\.0\.1$/i.test(host)) {
      return '/';
    }

    return STORE_CANONICAL;
  }

  function ensureStyles() {
    if (global.document.querySelector('style[' + ATTR + ']')) return;
    var style = global.document.createElement('style');
    style.setAttribute(ATTR, '1');
    style.textContent =
      '.whatupapps-store-back{' +
      'position:fixed;' +
      'left:max(10px,env(safe-area-inset-left,0px));' +
      'bottom:max(10px,env(safe-area-inset-bottom,0px));' +
      'z-index:2147483000;' +
      'display:inline-flex;' +
      'align-items:center;' +
      'gap:6px;' +
      'padding:8px 12px;' +
      'font:600 13px/1.2 system-ui,-apple-system,Segoe UI,sans-serif;' +
      'letter-spacing:.02em;' +
      'text-decoration:none;' +
      'color:#f4f7fb;' +
      'background:rgba(12,18,24,.82);' +
      'border:1px solid rgba(255,255,255,.22);' +
      'border-radius:8px;' +
      'backdrop-filter:blur(8px);' +
      '-webkit-backdrop-filter:blur(8px);' +
      'box-shadow:0 4px 16px rgba(0,0,0,.28);' +
      'pointer-events:auto;' +
      'touch-action:manipulation;' +
      '}' +
      '.whatupapps-store-back:hover{background:rgba(12,18,24,.94);color:#fff}' +
      '.whatupapps-store-back:focus-visible{outline:2px solid #7eb6ff;outline-offset:3px}';
    global.document.head.appendChild(style);
  }

  function mount() {
    var doc = global.document;
    if (!doc || !doc.body) return;
    if (doc.querySelector('a.whatupapps-store-back[' + ATTR + ']')) return;

    ensureStyles();

    var a = doc.createElement('a');
    a.className = 'whatupapps-store-back';
    a.setAttribute(ATTR, '1');
    a.href = storeHomeHref();
    a.textContent = '← Store';
    a.setAttribute('aria-label', 'Back to WhatUpApps store');
    a.rel = 'noopener';
    doc.body.appendChild(a);
  }

  function boot() {
    if (!global.document) return;
    if (global.document.body) {
      mount();
      return;
    }
    global.document.addEventListener('DOMContentLoaded', mount, { once: true });
  }

  // Test / reuse hooks
  global.WhatUpAppsStoreBack = {
    storeHomeHref: storeHomeHref,
    STORE_CANONICAL: STORE_CANONICAL,
    mount: mount,
  };

  boot();
})(typeof window !== 'undefined' ? window : globalThis);
