/* Calculated rail estimates, CAD, November 2026. The main page shows quote().sell, the make cost plus 40% profit. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PriceKit = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  /* Default scroll on the Rail 3D page: 180 lb, 3 m, 50 cm scroll, 60 mm rail, 300 mm scroll width. */
  const SCROLL_MASS = 19.49064225697032;
  const PUBLISHED = "Manufacturing comparison, November 2026. The price is that make-cost midpoint plus 40% profit.";
  const CALCULATED = "Same cost buckets as the manufacturing comparison, priced from what this rail actually uses. November 2026, Québec.";

  function money(v) {
    const n = Math.round(Number(v));
    const body = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (n < 0 ? "-$" : "$") + body;
  }

  const PROFIT = 0.4;

  function finish(id, name, kind, lines, caption, blurb, source, extra) {
    const low = lines.reduce((sum, line) => sum + line.low, 0);
    const high = lines.reduce((sum, line) => sum + line.high, 0);
    const mid = Math.round((low + high) / 2);
    /* Flex lines already include the studio's 40% markup, so mid is the sell price. */
    const marked = kind === "studio";
    const sellLow = marked ? low : Math.round(low * (1 + PROFIT));
    const sellHigh = marked ? high : Math.round(high * (1 + PROFIT));
    const sell = marked ? mid : Math.round(mid * (1 + PROFIT));
    return Object.assign({
      id, name, kind, lines, caption, blurb, source,
      low, high, mid, sell, sellLow, sellHigh, profit: PROFIT
    }, extra || {});
  }

  function line(name, low, high, note) {
    return { name, low: Math.round(low), high: Math.round(high), note };
  }

  function scrollQuote() {
    const mass = SCROLL_MASS;
    const glassKg = mass * 0.4;
    const woodKg = mass * 0.6;
    const lines = [
      line("Glass cloth", glassKg * 15, glassKg * 15, "40% of the default scroll mass at $15/kg, the studio glass price."),
      line("Hard maple", woodKg * 6, woodKg * 12, "60% of the mass. $6–12/kg for clear hard maple."),
      line("Epoxy", glassKg * 0.75 * 35, glassKg * 0.75 * 35, "0.75 kg of epoxy per kg of glass, at $35/kg, the studio epoxy price."),
      line("Urethane cap and pads", 80, 140, "Grind cap and the two foot pads."),
      line("Mould and bag", 200, 400, "One-off tooling for a single continuous part."),
      line("Labour", 16 * 45, 28 * 45, "16–28 hours at $45/h, the studio builder rate. No spring shop and no welds.")
    ];
    return finish(
      "scroll", "Scroll rail", "make", lines, "CAD with 40% profit",
      "Glass-faced maple, one continuous part, at the Rail 3D defaults (about " + mass.toFixed(1) + " kg).",
      "Default Rail 3D mass, studio material prices, November 2026.",
      { mass }
    );
  }

  function published(id, name, blurb, rows) {
    return finish(id, name, "make", rows, "CAD with 40% profit", blurb, PUBLISHED);
  }

  function zQuote() {
    return published("z-spring", "Z-spring, 3 parts", "Three custom 5160 springs. Lightest of the steel rails.", [
      line("Springs or spring steel", 350, 550, "5160 bar and 8 mm plate."),
      line("Spring shop", 700, 1300, "Taper, form, quench and temper, peen."),
      line("Mild steel", 40, 70, "Plates and the corner hardware stock."),
      line("Cutting", 250, 400, "Waterjet, laser, or plasma."),
      line("Machining", 0, 0, "None. No pivots."),
      line("Welding and fab labour", 150, 360, "Shop rate. The springs themselves are not welded."),
      line("Hardware", 60, 100, "Bolts and the polyurethane liners."),
      line("Coating", 150, 300, "One unit.")
    ]);
  }

  function leafQuote() {
    return published("parabolic", "Parabolic leaf", "One custom 5160 leaf on free-standing stands.", [
      line("Springs or spring steel", 150, 250, "5160 bar, 80 × 20 mm."),
      line("Spring shop", 780, 1300, "Taper or CNC, camber fixture, quench and temper, peen."),
      line("Mild steel", 240, 380, "Stands, sleds, and the tie bar."),
      line("Cutting", 70, 130, "Plate and tube cutting."),
      line("Machining", 0, 0, "None."),
      line("Welding and fab labour", 200, 400, "Shop rate for the stands and the frame."),
      line("Hardware", 90, 140, "Pins, bushings, and pads."),
      line("Coating", 220, 350, "One unit, Rev B base.")
    ]);
  }

  function coilQuote() {
    return published("coil", "Coil spring", "The prototype. Bought coils, welded frame, no spring shop.", [
      line("Springs or spring steel", 40, 240, "Two car rear coils, used to new."),
      line("Spring shop", 0, 0, "None. The coils are bought."),
      line("Mild steel", 350, 550, "Frame, arms, and the rail tube."),
      line("Cutting", 80, 150, "Tube and plate cutting."),
      line("Machining", 100, 250, "Pivots, pins, and housings."),
      line("Welding and fab labour", 250, 500, "Shop rate. Most of the cost is welding hours."),
      line("Hardware", 120, 200, "Bolts, polyurethane bushes, stops, and pads."),
      line("Coating", 160, 310, "One unit.")
    ]);
  }

  function calculated(id, name, blurb, rows) {
    return finish(id, name, "make", rows, "CAD with 40% profit", blurb, CALCULATED);
  }

  function onePieceQuote() {
    return calculated("one-piece", "One-piece coil", "One 5160 bar wound into both coils and the rail. No welds and no pins. Drawing FR-OP1-001 prices the make cost at $1,400–$2,800.", [
      line("5160 bar", 400, 700, "Ø34 × 16 m, about 110 kg. One bar, or two 8 m lengths flash-butt welded before winding."),
      line("Spring shop", 750, 1400, "Wind both Ø500 coils hot, quench and temper to 44–48 HRC, and shot-peen."),
      line("Mild steel feet", 40, 80, "Two RHS 80×40×3 foot bars, 1200 mm, with rubber pads."),
      line("Hardware", 50, 100, "Six M10 U-bolts and clamp plates, three on each bottom turn."),
      line("Coating", 160, 320, "Powder coat. Do not galvanize a hardened bar."),
      line("Proof test", 0, 200, "150 kg held 10 minutes, then 200 drops at 75 kg. Check the rail stays level within 5 mm.")
    ]);
  }

  function conicQuote() {
    return calculated("conic", "Conic coil", "One 5160 bar wound into two cones and the rail. No welds and no pins. Drawing FR-CN1-001 prices the make cost at $1,500–$3,000.", [
      line("5160 bar", 450, 780, "Ø34 × 19 m, about 130 kg of bar. One bar, or two 9.5 m lengths flash-butt welded before winding."),
      line("Spring shop", 820, 1500, "Wind both cones hot on a Ø700-to-Ø300 mandrel, quench and temper to 44–48 HRC, and shot-peen."),
      line("Mild steel feet", 40, 80, "Two RHS 80×40×3 foot bars, 1200 mm, with rubber pads."),
      line("Hardware", 50, 100, "Six M10 U-bolts and clamp plates, three on each bottom turn."),
      line("Coating", 140, 340, "Powder coat on about 145 kg. Do not galvanize a hardened bar."),
      line("Proof test", 0, 200, "150 kg held 10 minutes, then 200 drops at 75 kg. Check the rail stays level within 5 mm.")
    ]);
  }

  function cCoilQuote() {
    return calculated("c-coil", "C-coil", "Spring-steel C-legs with car coils standing inside. Two moving joints.", [
      line("Car coils", 40, 240, "Two coils, the same wrecker-to-new range as the coil spring rail."),
      line("Spring-steel plate", 180, 320, "Two C-legs from 5 × 300 mm plate. Less steel than the Z-spring set."),
      line("Spring shop", 400, 700, "Form and heat-treat the two C-legs. No taper rolling, so less than a parabolic leaf."),
      line("Mild steel", 220, 360, "Pipe, rocking saddles, and outriggers."),
      line("Cutting", 80, 150, "Same cutting range as the coil spring rail."),
      line("Machining", 60, 140, "Two pin joints, against four machined pivots on the coil rail."),
      line("Welding and fab labour", 160, 320, "Shop rate $90–110/h. Fewer weld joints than the coil frame."),
      line("Hardware", 90, 150, "Pins, polyurethane bushes, and pads."),
      line("Coating", 150, 280, "About 120 kg, the coil rail's coating band for a lighter unit.")
    ]);
  }

  function wheelQuote() {
    return calculated("wheel-hub", "Wheel-hub", "Junkyard wheels as feet, coils on short levers.", [
      line("Car coils", 40, 240, "Two coils, the same range as the coil spring rail."),
      line("Junkyard wheels", 40, 120, "Two flat tyres used as the feet."),
      line("Mild steel", 300, 480, "Levers, knuckle plates, and the tie pipe."),
      line("Cutting", 80, 150, "Same cutting range as the coil spring rail."),
      line("Machining", 100, 220, "Pivot pins and the perch."),
      line("Welding and fab labour", 220, 420, "Shop rate $90–110/h for the levers and plates."),
      line("Hardware", 100, 180, "Bushes, stops, and pads."),
      line("Coating", 160, 320, "About 145 kg."),
      line("Spring shop", 0, 0, "None. The coils are bought.")
    ]);
  }

  function wishboneQuote() {
    return calculated("wishbone", "Wishbone wheel-hub", "Two used double-wishbone corners and a pipe. No welds.", [
      line("Used wishbone corners", 150, 400, "Two scrapyard corners. The coil and the shock body come with the corner."),
      line("Pipe and sleeves", 80, 180, "One 2 inch pipe, 3 m, and two split sleeves."),
      line("Cutting", 30, 70, "Cut the pipe to length. There is no plate nesting."),
      line("Machining", 80, 180, "Bore the split sleeves for the knuckles."),
      line("Hardware", 40, 90, "Clamps and the bolts that hold the sleeves."),
      line("Coating", 40, 100, "A light coat on the pipe and the sleeves. The corners stay as they came."),
      line("Welding and fab labour", 0, 0, "None. The build has no welds."),
      line("Spring shop", 0, 0, "None. The coil comes with the used corner.")
    ]);
  }

  function torsionQuote() {
    return calculated("torsion", "Torsion bar", "Two straight 5160 bars on the coil rail's arms. Ø18 × 900 mm is the pop.", [
      line("Spring steel", 50, 100, "Two 5160 bars, about 5 kg together. The active shank is Ø18 × 900 mm."),
      line("Spring shop", 450, 800, "Quench, temper, shot peen, and preset. No taper and no forming, so less than a leaf."),
      line("Mild steel", 280, 450, "Sch 80 pipe, sleds, pedestals, tie, and outriggers. About 79 kg all in."),
      line("Cutting", 60, 120, "Tube and plate. Less nesting than a leaf or a Z-spring."),
      line("Machining", 180, 360, "Hex ends, the Ø28 journals, bronze bushes, and the anchor sockets."),
      line("Welding and fab labour", 180, 360, "Shop rate for the frame. The bars are not welded."),
      line("Hardware", 80, 150, "M12 anchors, pins, and the stops."),
      line("Coating", 120, 260, "Powder coat. Do not galvanize a hardened bar.")
    ]);
  }

  function flexQuote() {
    const glassKg = 7;
    const materials = Math.round(glassKg * 15 + glassKg * 0.75 * 35 + 25 + 70 + 15);
    const labour = Math.round(10 * 45);
    const mould = 40;
    const price = Math.round((materials + labour + mould) * 1.4);
    const markup = price - (materials + labour + mould);
    const lines = [
      line("Materials", materials, materials, "7.0 kg of glass at $15/kg, epoxy at 0.75 kg per kg of glass and $35/kg, plus $110 of urethane, pads, and consumables."),
      line("Labour", labour, labour, "10 hours at $45/h. Medium unit, the studio default."),
      line("Mould share", mould, mould, "The studio's per-unit mould charge."),
      line("Markup", markup, markup, "40%, the studio default. The make cost times 1.4, rounded to the dollar.")
    ];
    return finish(
      "flex", "Flex unit", "studio", lines,
      "CAD with 40% profit",
      "One medium flex unit at the studio defaults. A drawn line reprices this live.",
      "Flex Rail Studio formula: materials, labour, mould share, then 40% markup."
    );
  }

  const builders = [scrollQuote, zQuote, leafQuote, cCoilQuote, coilQuote, onePieceQuote, conicQuote, wheelQuote, wishboneQuote, torsionQuote, flexQuote];
  let cache = null;
  function quotes() {
    if (!cache) cache = builders.map((build) => build());
    return cache;
  }
  function quote(id) {
    return quotes().find((item) => item.id === id) || null;
  }

  return {
    SCROLL_MASS,
    PROFIT,
    money,
    quote,
    quotes,
    ids: function () { return quotes().map((item) => item.id); }
  };
});
