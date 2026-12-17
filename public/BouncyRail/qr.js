/* Mobile QR helpers for Bouncy Rail. Needs qrcode-lib.js in the browser (global qrcode). */
(function (root, factory) {
  const api = factory(typeof qrcode === "function" ? qrcode : (typeof require === "function" ? require("./qrcode-lib.js") : null));
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.QrKit = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (qrcodeFactory) {
  const LIVE_ROOT = "https://whatupapps.com/BouncyRail/";
  const LIVE_HOSTS = new Set([
    "whatupapps.com",
    "www.whatupapps.com",
    "nathapplications-andstuff.github.io",
  ]);

  function isLiveHost(hostname) {
    return LIVE_HOSTS.has(String(hostname || "").toLowerCase());
  }

  function isBouncyRailPath(pathname) {
    return /\/BouncyRail(\/|$)/i.test(String(pathname || "").replace(/\\/g, "/"));
  }

  /** Prefer the current page when already on the live site; otherwise the public root. */
  function mobileUrl(href, fallback) {
    const live = fallback || LIVE_ROOT;
    try {
      const url = new URL(String(href || ""), live);
      if (isLiveHost(url.hostname) && isBouncyRailPath(url.pathname)) {
        url.hash = "";
        return url.toString();
      }
    } catch (e) {}
    return live;
  }

  function makeCode(text) {
    if (typeof qrcodeFactory !== "function") {
      throw new Error("qrcode-lib.js is required to draw the QR code");
    }
    const payload = String(text || "");
    // typeNumber 0 = auto size
    const qr = qrcodeFactory(0, "M");
    qr.addData(payload);
    qr.make();
    return qr;
  }

  function toSvg(text, opts) {
    const qr = makeCode(text);
    const cell = (opts && opts.cellSize) || 4;
    const margin = opts && opts.margin != null ? opts.margin : 2;
    if (typeof qr.createSvgTag === "function") {
      return qr.createSvgTag(cell, margin);
    }
    const count = qr.getModuleCount();
    const dim = (count + margin * 2) * cell;
    let rects = "";
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (!qr.isDark(r, c)) continue;
        rects += `<rect x="${(c + margin) * cell}" y="${(r + margin) * cell}" width="${cell}" height="${cell}"/>`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${dim}" height="${dim}" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="#ffffff"/><g fill="#14202b">${rects}</g></svg>`;
  }

  function moduleCount(text) {
    return makeCode(text).getModuleCount();
  }

  return {
    LIVE_ROOT,
    LIVE_HOSTS,
    isLiveHost,
    isBouncyRailPath,
    mobileUrl,
    toSvg,
    moduleCount,
  };
});
