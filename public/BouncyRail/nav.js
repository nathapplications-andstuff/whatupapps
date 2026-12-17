/* Shared menu. Each entry is [group, path from the site root, label]. */
const PAGES = [
  ["Start", "index.html", "Overview"],
  ["Start", "account/sign-in.html", "Sign in"],
  ["Start", "account/create.html", "Create account"],
  ["Start", "account/profile.html", "Profile"],
  ["Start", "account/inbox.html", "Email inbox"],
  ["Start", "map/place-rail.html", "Place on the map"],
  ["Start", "shop/order.html", "Order"],
  ["Start", "docs/price-estimates.html", "Price estimates"],
  ["Start", "docs/manufacturing-comparison.html", "Manufacturing comparison"],
  ["Studies", "studies/pop-spring-shapes.html", "Pop Spring Shapes"],
  ["Studies", "studies/scroll-rail-3d.html", "Rail 3D"],
  ["Studies", "studies/rider-gif.html", "Rider GIF"],
  ["Studies", "studies/minimum-blueprint.html", "Short blueprint"],
  ["Studies", "New files/Metal Spring Atlas.html", "Metal Spring Atlas"],
  ["Steel rails", "rails/coil-spring/drawing.png", "Coil Spring Rail"],
  ["Steel rails", "rails/one-piece-coil/one-piece-coil-rail.html", "One-Piece Coil Rail"],
  ["Steel rails", "rails/conic-coil/conic-coil-rail.html", "Conic Coil Rail"],
  ["Steel rails", "rails/parabolic-leaf/parabolic-leaf-rail.html", "Parabolic Leaf Rail"],
  ["Steel rails", "rails/z-spring/z-spring-rail.html", "Z-Spring Rail"],
  ["Steel rails", "New files/Z-Spring Rail 3-Part.html", "Z-Spring Rail 3D"],
  ["Steel rails", "rails/c-coil/c-coil-rail.html", "C-Coil Rail"],
  ["Steel rails", "rails/wheel-hub/wheel-hub-rail.html", "Wheel-Hub Rail"],
  ["Steel rails", "rails/wheel-hub/wishbone-rail.html", "Wishbone Wheel-Hub"],
  ["Steel rails", "rails/torsion-bar/torsion-bar-rail.html", "Torsion Bar Rail"],
  ["Flex system", "flex/flex-rail-studio.html", "Flex Rail Studio"],
  ["Flex system", "flex/saddle-coupler.html", "Saddle Coupler"],
  ["Flex system", "flex/saddle-coupler-build.html", "Saddle Coupler Build"]
];

const script = document.querySelector("script[src$='nav.js']");
const prefix = script.getAttribute("src").replace(/nav\.js$/, "");
const here = decodeURIComponent(location.pathname).replace(/\\/g, "/");

const bar = document.createElement("div");
bar.className = "site-nav";

const brand = document.createElement("a");
brand.className = "site-brand";
brand.href = prefix + "index.html";
brand.textContent = "Bouncy Rail";

const current = document.createElement("span");
current.className = "site-current";

const button = document.createElement("button");
button.type = "button";
button.className = "site-menu-btn";
button.setAttribute("aria-expanded", "false");
button.setAttribute("aria-controls", "site-menu");
button.textContent = "Menu";

const menu = document.createElement("nav");
menu.id = "site-menu";
menu.className = "site-menu";
menu.hidden = true;
menu.setAttribute("aria-label", "All pages");

const groups = new Map();
for (const [group, href, label] of PAGES) {
  if (!groups.has(group)) {
    const section = document.createElement("div");
    section.className = "site-group";
    const title = document.createElement("p");
    title.textContent = group;
    section.appendChild(title);
    groups.set(group, section);
    menu.appendChild(section);
  }
  const link = document.createElement("a");
  link.href = prefix + href;
  link.textContent = label;
  if (here.endsWith("/" + href) || here.endsWith(href)) {
    link.setAttribute("aria-current", "page");
    current.textContent = label;
  }
  groups.get(group).appendChild(link);
}
if (!current.textContent) current.textContent = document.title;

function setOpen(open) {
  menu.hidden = !open;
  button.setAttribute("aria-expanded", open ? "true" : "false");
  button.textContent = open ? "Close" : "Menu";
}

button.addEventListener("click", () => setOpen(menu.hidden));
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !menu.hidden) {
    setOpen(false);
    button.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!menu.hidden && !bar.contains(event.target) && !menu.contains(event.target)) setOpen(false);
});

const THEME_KEY = "bouncy-rail-theme";
function savedTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === "light" || value === "dark" ? value : "";
  } catch (e) {
    return "";
  }
}
function applyTheme(mode) {
  if (mode === "light" || mode === "dark") document.documentElement.setAttribute("data-theme", mode);
  else document.documentElement.removeAttribute("data-theme");
}
function effectiveDark() {
  const set = document.documentElement.getAttribute("data-theme");
  if (set === "dark") return true;
  if (set === "light") return false;
  return matchMedia("(prefers-color-scheme: dark)").matches;
}
applyTheme(savedTheme());

const themeBtn = document.createElement("button");
themeBtn.type = "button";
themeBtn.className = "site-theme";
function paintTheme() {
  const dark = effectiveDark();
  themeBtn.textContent = dark ? "Light" : "Dark";
  themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
}
themeBtn.addEventListener("click", () => {
  const next = effectiveDark() ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  paintTheme();
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (!document.documentElement.getAttribute("data-theme")) paintTheme();
});
paintTheme();

const accountLink = document.createElement("a");
accountLink.className = "site-account";
function sessionName() {
  try {
    const value = JSON.parse(localStorage.getItem("bouncy-rail-session") || "null");
    return value && value.name ? String(value.name) : "";
  } catch (e) {
    return "";
  }
}
function paintAccount() {
  const name = sessionName();
  if (name) {
    accountLink.setAttribute("href", prefix + "account/profile.html");
    accountLink.textContent = name;
    accountLink.setAttribute("aria-label", "Profile for " + name);
  } else {
    accountLink.setAttribute("href", prefix + "account/sign-in.html");
    accountLink.textContent = "Sign in";
    accountLink.removeAttribute("aria-label");
  }
}
paintAccount();
document.addEventListener("bouncy-rail-session", paintAccount);
if (typeof fetch === "function") {
  fetch("/api/auth/get-session", { credentials: "include" }).then((res) => res.ok ? res.json() : null).then((data) => {
    const user = data && data.user;
    try {
      if (user && user.name) {
        localStorage.setItem("bouncy-rail-session", JSON.stringify({
          name: user.name,
          email: user.email || "",
          emailVerified: !!user.emailVerified,
        }));
      } else if (data === null || (data && !data.user)) {
        localStorage.removeItem("bouncy-rail-session");
      }
    } catch (e) {}
    paintAccount();
  }).catch(() => {});
}

const qrBtn = document.createElement("button");
qrBtn.type = "button";
qrBtn.className = "site-qr";
qrBtn.textContent = "QR";
qrBtn.setAttribute("aria-label", "Show QR code to open this site on a phone");
qrBtn.setAttribute("aria-haspopup", "dialog");

let qrDialog = null;
let qrLibs = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === "1") resolve();
      else existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load " + src)), { once: true });
      return;
    }
    const node = document.createElement("script");
    node.src = src;
    node.onload = () => {
      node.dataset.loaded = "1";
      resolve();
    };
    node.onerror = () => reject(new Error("Failed to load " + src));
    (document.head || document.documentElement).appendChild(node);
  });
}

function ensureQrLibs() {
  if (qrLibs) return qrLibs;
  qrLibs = (async () => {
    const g = typeof globalThis !== "undefined" ? globalThis : window;
    if (typeof g.qrcode !== "function") await loadScript(prefix + "qrcode-lib.js");
    if (!g.QrKit) await loadScript(prefix + "qr.js");
  })();
  return qrLibs;
}

function pageHref() {
  try {
    if (typeof location.href === "string" && location.href) return location.href;
  } catch (e) {}
  return "";
}

function paintQrDialog(url) {
  if (!qrDialog) {
    qrDialog = document.createElement("dialog");
    qrDialog.className = "site-qr-dialog";
    qrDialog.innerHTML =
      "<form method=\"dialog\">" +
      "<h2>Open on mobile</h2>" +
      "<p class=\"site-qr-lede\">Scan with your phone camera to open Bouncy Rail.</p>" +
      "<div class=\"site-qr-frame\" aria-hidden=\"true\"></div>" +
      "<p class=\"site-qr-url\"></p>" +
      "<button type=\"submit\" class=\"site-qr-close\">Close</button>" +
      "</form>";
    document.body.appendChild(qrDialog);
  }
  const frame = qrDialog.querySelector(".site-qr-frame");
  const urlEl = qrDialog.querySelector(".site-qr-url");
  const kit = (typeof globalThis !== "undefined" ? globalThis : window).QrKit;
  frame.innerHTML = kit.toSvg(url, { cellSize: 4, margin: 2 });
  urlEl.textContent = url;
  if (typeof qrDialog.showModal === "function") qrDialog.showModal();
  else qrDialog.setAttribute("open", "");
}

qrBtn.addEventListener("click", () => {
  ensureQrLibs()
    .then(() => {
      const kit = (typeof globalThis !== "undefined" ? globalThis : window).QrKit;
      const url = kit.mobileUrl(pageHref());
      paintQrDialog(url);
    })
    .catch(() => {
      const g = typeof globalThis !== "undefined" ? globalThis : window;
      const fallback = g.QrKit ? g.QrKit.LIVE_ROOT : "https://whatupapps.com/BouncyRail/";
      if (!qrDialog) {
        qrDialog = document.createElement("dialog");
        qrDialog.className = "site-qr-dialog";
        qrDialog.innerHTML =
          "<form method=\"dialog\">" +
          "<h2>Open on mobile</h2>" +
          "<p class=\"site-qr-lede\">QR drawing failed. Open this link on your phone:</p>" +
          "<p class=\"site-qr-url\"></p>" +
          "<button type=\"submit\" class=\"site-qr-close\">Close</button>" +
          "</form>";
        document.body.appendChild(qrDialog);
      }
      const urlEl = qrDialog.querySelector(".site-qr-url");
      if (urlEl) urlEl.textContent = fallback;
      if (typeof qrDialog.showModal === "function") qrDialog.showModal();
      else qrDialog.setAttribute("open", "");
    });
});

bar.append(brand, current, accountLink, qrBtn, themeBtn, button);
document.body.prepend(bar, menu);
