// Wishbone Wheel-Hub. Scrapyard double-wishbone corner, reassembled.
// The hub bearing stays in the pile. The 2″ pipe slides through the knuckle
// bore the hub occupied. The shock body stays, drained, as the coil support.
// Wrapped so these names stay off the page and the drawing script can run.

(function () {
const PIPE_OD = 60.3;
const PIPE_LEN = 3000;
const DESIGN_N = 4000;
const TARGET_STRESS_NOTE = 217;
const WELDS = 0;
const STOCK_FRACTION = 0.65;
const POP_REF_J = 770;
const POP_REF_CM = 37;

const GEO = Object.freeze({
  armLen: 430,
  theta0Deg: 27,
  pivotY: 225,
  preloadMm: 26,
  freeLen: 340,
  solidLen: 165,
  hubOut: -125,
  tyreR: 315,
  tyreH: 225,
  railAbovePin: 36,
  upperLen: 280,
  stopContactFraction: 0.5,
  stopPostX: -40,
  bushSpread: 260,
  rideBraceMm: 1200,
  pipeLen: PIPE_LEN,
  pipeOd: PIPE_OD,
});

const WALLS = Object.freeze({
  40: 3.91,
  80: 5.54,
});

function pipeSection(wallMm) {
  const od = PIPE_OD;
  const id = od - 2 * wallMm;
  if (!(wallMm > 0) || id <= 0) throw new Error("pipe wall must leave a bore");
  const secondMoment = (Math.PI / 64) * (od ** 4 - id ** 4);
  const modulus = secondMoment / (od / 2);
  const area = (Math.PI / 4) * (od ** 2 - id ** 2);
  return { od, id, secondMoment, modulus, area };
}

/** Radial thickness of a split sleeve that centers the pipe in a larger bore. */
function sleeveWallMm(boreMm) {
  if (!(boreMm > PIPE_OD)) return null;
  return (boreMm - PIPE_OD) / 2;
}

/** Simply-supported center bending stress, MPa. */
function bendingStressMPa(forceN, spanMm, wallMm) {
  const { modulus } = pipeSection(wallMm);
  const moment = (forceN * spanMm) / 4;
  return moment / modulus;
}

/**
 * Lug spacing on a fixed pipe. A landing in the middle bends the span;
 * a landing on the tip bends the overhang. They match when the span is 2/3 of the pipe.
 */
function recommendedSpan(pipeLen = PIPE_LEN) {
  return Math.round(((2 / 3) * pipeLen) / 10) * 10;
}

function governingStress(forceN, spanMm, wallMm, pipeLen = PIPE_LEN) {
  const { modulus } = pipeSection(wallMm);
  const overhang = (pipeLen - spanMm) / 2;
  const mCenter = (forceN * spanMm) / 4;
  const mEnd = forceN * Math.max(0, overhang);
  const moment = Math.max(mCenter, mEnd);
  return {
    mpa: moment / modulus,
    mCenter,
    mEnd,
    overhang,
    governs: mEnd > mCenter ? "end" : "center",
  };
}

function stopGeometry(armLen = GEO.armLen, geo = GEO) {
  const theta = (geo.theta0Deg * Math.PI) / 180;
  const contact = {
    x: armLen * geo.stopContactFraction * Math.cos(theta),
    y: geo.pivotY + armLen * geo.stopContactFraction * Math.sin(theta),
  };
  // The foot is under the bar. The bar crosses both legs at this contact.
  return {
    ok: true,
    contact,
    post: { x: contact.x, y: geo.pivotY },
  };
}

function armTip(thetaRad, armLen, pivotY = GEO.pivotY) {
  return {
    x: armLen * Math.cos(thetaRad),
    y: pivotY + armLen * Math.sin(thetaRad),
  };
}

function pointLineGap(point, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len === 0) return Math.hypot(point.x - a.x, point.y - a.y);
  return Math.abs(dx * (a.y - point.y) - dy * (a.x - point.x)) / len;
}

function slotOverStroke(armLen, theta0, thetaStop) {
  const reach = (theta) => armLen * Math.cos(theta);
  const rest = reach(theta0);
  let peak = 0;
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const theta = theta0 + ((thetaStop - theta0) * i) / steps;
    peak = Math.max(peak, 2 * Math.abs(reach(theta) - rest));
  }
  return peak;
}

function massKg(wallMm) {
  const { area } = pipeSection(wallMm);
  const pipe = area * 0.00785 * (PIPE_LEN / 1000);
  const donor = 70;
  const shop = 6;
  return { pipe, donor, shop, total: pipe + donor + shop };
}

function sidePushN(massKgTotal, halfBaseM, heightM = 1) {
  return (massKgTotal * 9.81 * halfBaseM) / heightM;
}

function evaluate({
  forceN = DESIGN_N,
  rateNmm = 30,
  fraction = 0.41,
  wallMm = WALLS[40],
  armLen = GEO.armLen,
} = {}) {
  if (!(fraction > 0 && fraction < 1)) throw new Error("perch fraction must sit on the arm");
  const theta0 = (GEO.theta0Deg * Math.PI) / 180;
  const mr = fraction;
  const kt = rateNmm * mr * mr;
  const f0 = rateNmm * GEO.preloadMm * mr;
  const usable = GEO.freeLen - GEO.preloadMm - GEO.solidLen;
  const sSolid = usable / mr;
  let travel = forceN / 2 > f0 ? (forceN / 2 - f0) / kt : 0;
  let hitSolid = false;
  if (travel > sSolid) {
    travel = sSolid;
    hitSolid = true;
  }
  const sinMin = -0.95;
  const sGeom = armLen * (Math.sin(theta0) - sinMin);
  if (travel > sGeom) travel = sGeom;
  const sinTheta = Math.sin(theta0) - travel / armLen;
  const theta = Math.asin(Math.max(-1, Math.min(1, sinTheta)));
  const tip = armTip(theta, armLen);
  const tipRest = armTip(theta0, armLen);
  const r = fraction * armLen;
  const perch = armTip(theta, r);
  const perchRest = armTip(theta0, r);
  const seat = {
    x: perchRest.x,
    y: GEO.tyreH,
  };
  const span = recommendedSpan(PIPE_LEN);
  const stress = governingStress(forceN, span, wallMm);
  const energyJ = (2 * (f0 * travel + 0.5 * kt * travel * travel)) / 1000;
  const stop = stopGeometry(armLen);
  const gap = stop.ok
    ? pointLineGap(stop.contact, { x: 0, y: GEO.pivotY }, tip)
    : null;
  const thetaStop = Math.asin(Math.max(-1, Math.sin(theta0) - sSolid / armLen));
  const slotBare = slotOverStroke(armLen, theta0, thetaStop);
  const reachRest = tipRest.x;
  const mass = massKg(wallMm);
  const pipeBottom = tip.y + GEO.railAbovePin - PIPE_OD / 2;

  return {
    fraction,
    mr,
    rate: 2 * kt,
    travelMm: travel,
    energyJ,
    popCm: (POP_REF_CM * energyJ) / POP_REF_J,
    coilN: rateNmm * (GEO.preloadMm + mr * travel),
    preloadMm: GEO.preloadMm,
    thetaDeg: (theta * 180) / Math.PI,
    theta0Deg: GEO.theta0Deg,
    bushSwingDeg: GEO.theta0Deg - (theta * 180) / Math.PI,
    solidSwingDeg: GEO.theta0Deg - (thetaStop * 180) / Math.PI,
    pressRubber: GEO.theta0Deg - (thetaStop * 180) / Math.PI > 20,
    hitSolid,
    spanMm: span,
    overhangMm: stress.overhang,
    stressMPa: stress.mpa,
    stressGoverns: forceN > 0 ? stress.governs : "center",
    wallMm,
    pipeLen: PIPE_LEN,
    pivotSpacingMm: span + 2 * reachRest,
    slotMm: Math.ceil(slotBare + 15),
    welds: WELDS,
    massKg: mass.total,
    mass,
    seatY: seat.y,
    seatClear: seat.y >= 40,
    perch,
    seat,
    tip,
    tipRest,
    pivotY: GEO.pivotY,
    armLen,
    railAbovePin: GEO.railAbovePin,
    hubOut: GEO.hubOut,
    tyreR: GEO.tyreR,
    tyreH: GEO.tyreH,
    stop,
    gapMm: gap,
    pipeBottomMm: pipeBottom,
    sidePushTyreN: sidePushN(mass.total, GEO.tyreR / 1000),
    sidePushBraceN: sidePushN(mass.total, GEO.rideBraceMm / 1000),
  };
}


globalThis.WishboneCalc={PIPE_OD,PIPE_LEN,DESIGN_N,TARGET_STRESS_NOTE,WELDS,STOCK_FRACTION,POP_REF_J,POP_REF_CM,GEO,WALLS,pipeSection,sleeveWallMm,bendingStressMPa,recommendedSpan,governingStress,stopGeometry,armTip,massKg,sidePushN,evaluate};
})();
