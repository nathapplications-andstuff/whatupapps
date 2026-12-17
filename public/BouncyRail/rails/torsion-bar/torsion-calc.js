// Torsion Bar Rail. The coil-spring rail's swing arms, with a 5160 bar
// in place of each coil. The shank twists; the arm turns that into pop.
// Wrapped so these names stay off the page and the drawing script can run.

(function () {
const G_PA = 79e9;
const STEEL = 7850;
const DESIGN_N = 4000;
const POP_REF_J = 770;
const POP_REF_CM = 37;
const PIPE_OD = 60.3;
const PIPE_LEN = 2000;
const PHI_LAND_DEG = 44.4;

const GEO = Object.freeze({
  armLen: 450,
  theta0Deg: 27,
  pivotY: 300,
  barD: 18,
  activeLen: 900,
  preloadDeg: 10,
  journalD: 28,
  journalLen: 60,
  armHexAcross: 26,
  armHexLen: 40,
  anchorHexAcross: 32,
  anchorHexLen: 50,
  railAbovePin: 80,
  floorGap: 100,
  span: 2000,
  pipeLen: PIPE_LEN,
  pipeOd: PIPE_OD,
  outriggerMm: 1200,
  sledWidthMm: 250,
  filletMm: 3,
  phiLandDeg: PHI_LAND_DEG,
});

const WALLS = Object.freeze({
  40: 3.91,
  80: 5.54,
});

function polarJ(diameterMm) {
  const d = diameterMm / 1000;
  return { d, r: d / 2, J: (Math.PI / 32) * d ** 4 };
}

/** Torsional rate of one round bar, N·m per radian. */
function barRate(diameterMm, lengthMm, gPa = G_PA) {
  if (!(diameterMm > 0) || !(lengthMm > 0)) throw new Error("bar needs a diameter and a length");
  const { J } = polarJ(diameterMm);
  return (gPa * J) / (lengthMm / 1000);
}

/** Outer-fiber shear in the round shank, MPa. */
function shearStressMPa(torqueNm, diameterMm) {
  if (!(diameterMm > 0)) throw new Error("diameter must be positive");
  const { r, J } = polarJ(diameterMm);
  return (torqueNm * r) / J / 1e6;
}

function pipeSection(wallMm) {
  const od = PIPE_OD;
  const id = od - 2 * wallMm;
  if (!(wallMm > 0) || id <= 0) throw new Error("pipe wall must leave a bore");
  const secondMoment = (Math.PI / 64) * (od ** 4 - id ** 4);
  const modulus = secondMoment / (od / 2);
  const area = (Math.PI / 4) * (od ** 2 - id ** 2);
  return { od, id, secondMoment, modulus, area };
}

/** Bending in the pipe. The pipe ends at the lugs, so a landing in the middle governs. */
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

/**
 * Smallest gap between the moving pipe and the arms, posts, and bars, in mm.
 * Negative means the pipe passes through that part.
 * The left lug is fixed on the pipe end. The right lug slides, so the pipe
 * shifts and the right end overhangs the arm by the scrub.
 */
function strokeClearanceMm(armHalfMm = 16) {
  const hang = GEO.railAbovePin;
  const pipeR = PIPE_OD / 2;
  const armLen = GEO.armLen;
  const pivotX = GEO.span / 2 + armLen * Math.cos((GEO.theta0Deg * Math.PI) / 180);
  const phiMax = bumpPhi(armLen, GEO.theta0Deg, GEO.pivotY, hang, GEO.floorGap, PIPE_OD);
  const postHalf = 30;
  let min = Infinity;
  for (let k = 0; k <= 72; k++) {
    const p = pose((phiMax * k) / 72, armLen, GEO.theta0Deg, GEO.pivotY);
    const pinRight = pivotX - p.reach;
    const pinLeft = -pinRight;
    const pipeY = p.tipY + hang;
    const x0 = pinLeft;
    const x1 = pinLeft + GEO.pipeLen;
    const sampleArm = (pivot, pin) => {
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const x = pivot + (pin - pivot) * t;
        const y = GEO.pivotY + (p.tipY - GEO.pivotY) * t;
        if (x < x0 || x > x1) continue;
        min = Math.min(min, Math.abs(y - pipeY) - (pipeR + armHalfMm));
      }
    };
    sampleArm(pivotX, pinRight);
    sampleArm(-pivotX, pinLeft);
    for (const px of [pivotX, -pivotX]) {
      if (px + postHalf > x0 && px - postHalf < x1) {
        const overlap = Math.min(GEO.pivotY, pipeY + pipeR) - Math.max(0, pipeY - pipeR);
        if (overlap > 0) min = Math.min(min, -overlap);
      }
      const bar0 = px;
      const bar1 = px + Math.sign(px) * GEO.activeLen;
      const lo = Math.min(bar0, bar1);
      const hi = Math.max(bar0, bar1);
      if (lo < x1 && hi > x0) {
        min = Math.min(min, Math.abs(GEO.pivotY - pipeY) - (pipeR + GEO.barD / 2));
      }
    }
  }
  return min;
}

function pose(phiRad, armLen, theta0Deg, pivotY) {
  const th0 = (theta0Deg * Math.PI) / 180;
  const th = th0 - phiRad;
  const reach = armLen * Math.cos(th);
  const reach0 = armLen * Math.cos(th0);
  return {
    th,
    th0,
    reach,
    reach0,
    tipY: pivotY + armLen * Math.sin(th),
    scrub: reach - reach0,
  };
}

/** Twist at which the pipe bottom meets the bump stop. */
function bumpPhi(armLen, theta0Deg, pivotY, railAbovePin, floorGap, od) {
  const tipMin = floorGap - railAbovePin + od / 2;
  const sinMin = (tipMin - pivotY) / armLen;
  const thMin = Math.asin(Math.max(-0.95, Math.min(0.95, sinMin)));
  const th0 = (theta0Deg * Math.PI) / 180;
  return Math.max(0, th0 - thMin);
}

function cylMass(diameterMm, lengthMm) {
  const r = diameterMm / 2000;
  return Math.PI * r * r * (lengthMm / 1000) * STEEL;
}

function rhsMass(widthMm, heightMm, wallMm, lengthMm) {
  const area = widthMm * heightMm - (widthMm - 2 * wallMm) * (heightMm - 2 * wallMm);
  return (area / 1e6) * (lengthMm / 1000) * STEEL;
}

function massKg(diameterMm, lengthMm, wallMm) {
  const ends = cylMass(GEO.journalD, GEO.journalLen)
    + cylMass(GEO.armHexAcross, GEO.armHexLen)
    + cylMass(GEO.anchorHexAcross, GEO.anchorHexLen);
  const bars = 2 * (cylMass(diameterMm, lengthMm) + ends);
  const arms = 2 * rhsMass(60, 40, 4, 480) + 2;
  const pipe = (pipeSection(wallMm).area / 1e6) * (PIPE_LEN / 1000) * STEEL;
  const pedestals = 8;
  const anchors = 8;
  const sleds = 2 * ((700 * 250 * 6) / 1e9) * STEEL;
  const tie = rhsMass(40, 40, 3, 2400);
  const outriggers = 2 * rhsMass(40, 40, 3, GEO.outriggerMm);
  const hardware = 2.5;
  return {
    bars,
    arms,
    pipe,
    pedestals,
    anchors,
    sleds,
    tie,
    outriggers,
    hardware,
    total: bars + arms + pipe + pedestals + anchors + sleds + tie + outriggers + hardware,
  };
}

function evaluate({
  forceN = DESIGN_N,
  diameterMm = GEO.barD,
  lengthMm = GEO.activeLen,
  preloadDeg = GEO.preloadDeg,
  armLen = GEO.armLen,
  wallMm = WALLS[80],
  theta0Deg = GEO.theta0Deg,
} = {}) {
  if (!(preloadDeg >= 0)) throw new Error("preload cannot be negative");
  const kTheta = barRate(diameterMm, lengthMm);
  const pre = (preloadDeg * Math.PI) / 180;
  const th0 = (theta0Deg * Math.PI) / 180;
  const a = armLen / 1000;
  const phiMax = bumpPhi(armLen, theta0Deg, GEO.pivotY, GEO.railAbovePin, GEO.floorGap, PIPE_OD);
  const torqueOf = (phi) => kTheta * (pre + phi);
  const demand = (phi) => (forceN / 2) * a * Math.cos(th0 - phi);

  let phi = 0;
  let hitBump = false;
  if (forceN > 0 && demand(0) > torqueOf(0)) {
    let lo = 0;
    let hi = phiMax;
    for (let i = 0; i < 64; i++) {
      const mid = (lo + hi) / 2;
      if (torqueOf(mid) < demand(mid)) lo = mid;
      else hi = mid;
    }
    phi = (lo + hi) / 2;
    if (torqueOf(phiMax) < demand(phiMax) - 1e-3) {
      phi = phiMax;
      hitBump = true;
    }
  }

  const p = pose(phi, armLen, theta0Deg, GEO.pivotY);
  const torqueNm = torqueOf(phi);
  const torqueRest = torqueOf(0);
  const travelMm = armLen * (Math.sin(th0) - Math.sin(p.th));
  const energyJ = kTheta * (2 * pre * phi + phi * phi);
  const lever0 = a * Math.cos(th0);
  const rateStart = (2 * kTheta) / (lever0 * lever0) / 1000;
  const cosNow = Math.cos(p.th);
  const barForceN = cosNow > 0.2 ? (2 * torqueNm) / (a * cosNow) : forceN;
  const stopN = Math.max(0, forceN - barForceN);
  const rateSecant = travelMm > 1 ? (hitBump ? barForceN : forceN) / travelMm : rateStart;

  let peakGap = 0;
  for (let i = 0; i <= 48; i++) {
    peakGap = Math.max(peakGap, Math.abs(pose((phiMax * i) / 48, armLen, theta0Deg, GEO.pivotY).scrub));
  }

  const stress = governingStress(forceN, GEO.span, wallMm);
  const mass = massKg(diameterMm, lengthMm, wallMm);
  const pipeBottomMm = p.tipY + GEO.railAbovePin - PIPE_OD / 2;
  const hipM = 1;
  const sidePush = (halfMm) => (mass.total * 9.81 * (halfMm / 1000)) / hipM;

  return {
    diameterMm,
    lengthMm,
    preloadDeg,
    armLen,
    theta0Deg,
    kTheta,
    travelMm,
    energyJ,
    popCm: (POP_REF_CM * energyJ) / POP_REF_J,
    tauMPa: shearStressMPa(torqueNm, diameterMm),
    tauRestMPa: shearStressMPa(torqueRest, diameterMm),
    torqueNm,
    rateStart,
    rateSecant,
    barForceN,
    stopN,
    phiDeg: (phi * 180) / Math.PI,
    thetaDeg: (p.th * 180) / Math.PI,
    presetDeg: ((pre + phi) * 180) / Math.PI * 1.3,
    hitBump,
    tip: { x: p.reach, y: p.tipY },
    tipRest: { x: p.reach0, y: GEO.pivotY + armLen * Math.sin(th0) },
    scrubMm: p.scrub,
    slotNowMm: 2 * Math.abs(p.scrub),
    slotMm: 2 * peakGap,
    pipeBottomMm,
    pipeTopMm: p.tipY + GEO.railAbovePin + PIPE_OD / 2,
    stressMPa: stress.mpa,
    stress,
    spanMm: GEO.span,
    pivotFromCenter: GEO.span / 2 + p.reach0,
    wallMm,
    mass,
    sidePushN: sidePush(GEO.outriggerMm),
    sidePushBareN: sidePush(GEO.sledWidthMm / 2),
  };
}

globalThis.TorsionCalc = {
  G_PA,
  STEEL,
  DESIGN_N,
  POP_REF_J,
  POP_REF_CM,
  PIPE_OD,
  PIPE_LEN,
  PHI_LAND_DEG,
  GEO,
  WALLS,
  barRate,
  shearStressMPa,
  pipeSection,
  governingStress,
  bumpPhi,
  massKg,
  pose,
  strokeClearanceMm,
  evaluate,
};
})();
