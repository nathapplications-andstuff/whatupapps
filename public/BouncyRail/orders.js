/* Orders, the shop-file subscription, delivery, and the 10k-like rail. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.OrderKit = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const KEY = "bouncy-rail-orders";
  const FILES_KEY = "bouncy-rail-files";
  const SHOP = {
    handle: "@bouncyrail",
    paypal: "https://www.paypal.com/paypalme/bouncyrail",
    etransfer: "pay@bouncyrail.ca",
    likes: 10000,
    filesPrice: 49,
    filesDays: 365
  };

  function money(v) {
    const n = Math.round(Number(v) || 0);
    const body = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (n < 0 ? "-$" : "$") + body;
  }

  function clean(value) {
    return String(value || "").trim();
  }

  function checkAddress(address) {
    const src = address || {};
    const fields = [
      ["name", "Enter the name for the delivery."],
      ["line1", "Enter the street."],
      ["city", "Enter the city."],
      ["region", "Enter the province or region."],
      ["postal", "Enter the postal code."],
      ["country", "Enter the country."],
      ["message", "Write a message for the shop."]
    ];
    for (const pair of fields) {
      if (!clean(src[pair[0]])) return { ok: false, error: pair[1] };
    }
    return {
      ok: true,
      address: {
        name: clean(src.name),
        line1: clean(src.line1),
        city: clean(src.city),
        region: clean(src.region),
        postal: clean(src.postal),
        country: clean(src.country),
        message: clean(src.message)
      }
    };
  }

  function deliveryOptions(address) {
    const country = clean(address && address.country).toLowerCase();
    const region = clean(address && address.region).toLowerCase();
    const canada = country === "canada" || country === "ca";
    const quebec = canada && /^(qc|québec|quebec)$/.test(region);
    const options = [{ id: "pickup", name: "Pick up in Montréal", price: 0, days: "When it is ready" }];
    if (!clean(address && address.line1) || !clean(address && address.city) || !country) {
      return { options: options, note: "Enter the street, city, and country to see shipping." };
    }
    if (canada && quebec) options.push({ id: "qc", name: "Freight inside Québec", price: 80, days: "3–7 days after it ships" });
    if (canada) options.push({ id: "ca", name: "Freight across Canada", price: quebec ? 120 : 140, days: "5–12 days after it ships" });
    if (!canada) options.push({ id: "world", name: "International freight", price: 280, days: "2–4 weeks after it ships" });
    return { options: options, note: "Routes from this address. Not a live carrier quote." };
  }

  function socialCovers(description, likes) {
    const text = String(description || "");
    const handle = SHOP.handle.toLowerCase();
    if (text.toLowerCase().indexOf(handle) < 0) {
      return { ok: false, error: "The description has to include " + SHOP.handle + "." };
    }
    const count = Number(likes);
    if (!(count >= SHOP.likes)) {
      return { ok: false, error: "The post needs " + SHOP.likes.toLocaleString("en-CA") + " likes." };
    }
    return { ok: true, price: 0 };
  }

  function checkout(input) {
    const src = input || {};
    const who = checkAddress(src.address);
    if (!who.ok) return who;
    const found = deliveryOptions(who.address);
    const delivery = found.options.find((item) => item.id === src.delivery);
    if (!delivery) return { ok: false, error: "Choose a delivery option." };
    let goods = 0;
    if (src.kind === "files") goods = SHOP.filesPrice;
    else if (src.kind === "social") {
      const claim = socialCovers(src.description, src.likes);
      if (!claim.ok) return claim;
      goods = 0;
    } else if (src.kind === "unit" || src.kind === "line") {
      goods = Math.round(Number(src.goods));
      if (!(goods > 0)) return { ok: false, error: "This order has no price." };
    } else {
      return { ok: false, error: "Choose what to order." };
    }
    const total = goods + delivery.price;
    const method = total === 0 ? "social" : src.method;
    if (method !== "paypal" && method !== "etransfer" && method !== "social") {
      return { ok: false, error: "Pay with PayPal or an email transfer." };
    }
    return { ok: true, goods: goods, delivery: delivery, total: total, method: method, address: who.address };
  }

  function enqueue(queue, order) {
    const list = (queue || []).concat([order]);
    list.sort((a, b) => a.paidAt - b.paidAt || String(a.id).localeCompare(String(b.id)));
    const place = list.findIndex((item) => item.id === order.id) + 1;
    return { queue: list, place: place };
  }

  function filesOpen(record, now) {
    return !!(record && record.until > (now || Date.now()));
  }

  function filesRecord(paidAt) {
    const start = paidAt || Date.now();
    return { paidAt: start, until: start + SHOP.filesDays * 24 * 60 * 60 * 1000 };
  }

  function paypalLink(total) {
    return SHOP.paypal + "/" + Math.round(Number(total) || 0) + "CAD";
  }

  function readFiles(store) {
    try { return JSON.parse(store.get(FILES_KEY) || "null"); }
    catch (e) { return null; }
  }

  function saveFiles(store, record) {
    store.set(FILES_KEY, JSON.stringify(record));
  }

  return {
    KEY: KEY,
    FILES_KEY: FILES_KEY,
    SHOP: SHOP,
    money: money,
    checkAddress: checkAddress,
    deliveryOptions: deliveryOptions,
    socialCovers: socialCovers,
    checkout: checkout,
    enqueue: enqueue,
    filesOpen: filesOpen,
    filesRecord: filesRecord,
    paypalLink: paypalLink,
    readFiles: readFiles,
    saveFiles: saveFiles
  };
});
