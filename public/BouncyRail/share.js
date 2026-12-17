/* Share targets for the rider GIF. File networks have no public image URL to attach. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ShareKit = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const caption = "A rider bouncing on the Bouncy Rail";

  function enc(value) { return encodeURIComponent(value); }

  const networks = [
    { id: "x", name: "X", href: (p) => "https://twitter.com/intent/tweet?text=" + enc(p.text) + "&url=" + enc(p.url) },
    { id: "facebook", name: "Facebook", href: (p) => "https://www.facebook.com/sharer/sharer.php?u=" + enc(p.url) },
    { id: "instagram", name: "Instagram", file: true },
    { id: "tiktok", name: "TikTok", file: true },
    { id: "reddit", name: "Reddit", href: (p) => "https://www.reddit.com/submit?url=" + enc(p.url) + "&title=" + enc(p.text) },
    { id: "pinterest", name: "Pinterest", href: (p) => "https://pinterest.com/pin/create/button/?url=" + enc(p.url) + "&description=" + enc(p.text) },
    { id: "linkedin", name: "LinkedIn", href: (p) => "https://www.linkedin.com/sharing/share-offsite/?url=" + enc(p.url) },
    { id: "whatsapp", name: "WhatsApp", href: (p) => "https://wa.me/?text=" + enc(p.text + " " + p.url) },
    { id: "telegram", name: "Telegram", href: (p) => "https://t.me/share/url?url=" + enc(p.url) + "&text=" + enc(p.text) },
    { id: "email", name: "Email", href: (p) => "mailto:?subject=" + enc(p.text) + "&body=" + enc(p.text + "\n" + p.url) }
  ];

  function shareTarget(id, payload) {
    const item = networks.find((network) => network.id === id);
    if (!item) return null;
    if (item.file) return { id: item.id, name: item.name, file: true };
    return { id: item.id, name: item.name, file: false, href: item.href(payload) };
  }

  function pageUrl(href) {
    try {
      const url = new URL(href);
      url.hash = "";
      return url.toString();
    } catch (e) {
      return String(href || "");
    }
  }

  return { caption, networks, shareTarget, pageUrl };
});
