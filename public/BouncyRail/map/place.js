/* Place a Flex Rail Studio ground line on a map. +x at heading 0 points north. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PlaceKit = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const R = 6378137;
  const KEY = "bouncy-rail-place";
  const DEFAULT_ORIGIN = { lat: 45.5017, lng: -73.5673, zoom: 18, heading: 0 };

  function studioPlan(saved) {
    const pts = saved && Array.isArray(saved.points) ? saved.points : [];
    if (pts.length < 2) return null;
    return pts.map((p) => ({ x: +p.x || 0, y: +p.y || 0, z: +p.z || 0 }));
  }

  function pathLength(points) {
    let length = 0;
    for (let i = 1; i < points.length; i++) {
      length += Math.hypot(points[i].x - points[i - 1].x, (points[i].z || 0) - (points[i - 1].z || 0));
    }
    return length;
  }

  function placeRail(points, origin, headingDeg) {
    const heading = (+headingDeg || 0) * Math.PI / 180;
    const cos = Math.cos(heading);
    const sin = Math.sin(heading);
    const lat0 = origin.lat * Math.PI / 180;
    return points.map((p) => {
      const north = p.x * cos - (p.z || 0) * sin;
      const east = p.x * sin + (p.z || 0) * cos;
      return {
        lat: origin.lat + (north / R) * (180 / Math.PI),
        lng: origin.lng + (east / (R * Math.cos(lat0))) * (180 / Math.PI),
        y: p.y || 0
      };
    });
  }

  function googleEmbed(lat, lng, zoom) {
    const z = zoom == null ? DEFAULT_ORIGIN.zoom : zoom;
    return "https://maps.google.com/maps?q=" + Number(lat).toFixed(6) + "," + Number(lng).toFixed(6) + "&z=" + z + "&output=embed";
  }

  function googleLink(lat, lng) {
    return "https://www.google.com/maps/search/?api=1&query=" + Number(lat).toFixed(6) + "," + Number(lng).toFixed(6);
  }

  function parseLatLng(text) {
    const match = String(text || "").trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
    if (!match) return null;
    const lat = +match[1];
    const lng = +match[2];
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
    return { lat, lng };
  }

  function savePlace(store, place) {
    store.set(KEY, JSON.stringify({
      lat: +place.lat,
      lng: +place.lng,
      heading: +place.heading || 0
    }));
  }

  function loadPlace(store) {
    try {
      const value = JSON.parse(store.get(KEY) || "null");
      if (!value || !Number.isFinite(+value.lat) || !Number.isFinite(+value.lng)) return null;
      return { lat: +value.lat, lng: +value.lng, heading: +value.heading || 0 };
    } catch (e) {
      return null;
    }
  }

  return {
    KEY,
    DEFAULT_ORIGIN,
    studioPlan,
    pathLength,
    placeRail,
    googleEmbed,
    googleLink,
    parseLatLng,
    savePlace,
    loadPlace
  };
});
