/**
 * PhingPhong shared rules: swing eligibility, return windows, join URLs.
 * Kept as a separate file so host and join clients share one contract.
 */
(function (global) {
  const State = Object.freeze({
    MY_SERVE: 'MY_SERVE',
    BALL_IN_FLIGHT_MINE: 'BALL_IN_FLIGHT_MINE',
    WAITING_OPPONENT_SERVE: 'WAITING_OPPONENT_SERVE',
    BALL_IN_FLIGHT_THEIRS: 'BALL_IN_FLIGHT_THEIRS',
  });

  const Defaults = Object.freeze({
    LATE_GRACE_MS: 180,
    EARLY_WINDOW_MS: 220,
    AIM_HIT_RADIUS: 0.55,
  });

  function canSwing(state) {
    return state === State.MY_SERVE || state === State.BALL_IN_FLIGHT_THEIRS;
  }

  function evaluateReturn({ aimError, elapsedMs, arrivalMs }) {
    const early = Defaults.EARLY_WINDOW_MS;
    const late = Defaults.LATE_GRACE_MS;
    const inWindow =
      elapsedMs >= Math.max(0, arrivalMs - early) &&
      elapsedMs <= arrivalMs + late;
    const aimOk = Number(aimError) <= Defaults.AIM_HIT_RADIUS;
    return { hit: Boolean(inWindow && aimOk) };
  }

  function normalizeJoinCode(raw) {
    if (raw == null) return null;
    const s = String(raw).trim().toLowerCase();
    if (!s) return null;
    if (/^pp\d{4}$/.test(s)) return s;
    if (/^\d{4}$/.test(s)) return 'pp' + s;
    return s;
  }

  function parseJoinCode(search) {
    try {
      const q = new URLSearchParams(search || '');
      return normalizeJoinCode(q.get('join') || q.get('code') || q.get('peer'));
    } catch (_) {
      return null;
    }
  }

  function parseJoinCodeFromLocation(search, hash) {
    const fromQuery = parseJoinCode(search);
    if (fromQuery) return fromQuery;
    const h = String(hash || '').replace(/^#/, '');
    if (!h) return null;
    try {
      if (h.includes('=')) {
        const q = new URLSearchParams(h);
        return normalizeJoinCode(q.get('join') || q.get('code') || q.get('peer'));
      }
      return normalizeJoinCode(h);
    } catch (_) {
      return normalizeJoinCode(h);
    }
  }

  function buildShareUrls(origin, code) {
    const base = String(origin || '').replace(/\/$/, '');
    const path = typeof location !== 'undefined' ? location.pathname : '/PhingPhong/';
    const gameUrl = base + path;
    const normalized = normalizeJoinCode(code);
    const joinUrl = normalized
      ? gameUrl + (gameUrl.includes('?') ? '&' : '?') + 'join=' + encodeURIComponent(normalized)
      : null;
    return { gameUrl, joinUrl };
  }

  global.GameRules = {
    State,
    Defaults,
    canSwing,
    evaluateReturn,
    normalizeJoinCode,
    parseJoinCode,
    parseJoinCodeFromLocation,
    buildShareUrls,
  };
})(typeof window !== 'undefined' ? window : globalThis);
