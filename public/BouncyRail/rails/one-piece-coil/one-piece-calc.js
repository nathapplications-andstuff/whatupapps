// One-piece coil rail, FR-OP1. One 5160 bar: coil, straight rail, coil.
// The two end rates and the rail-flex rate are the drawing's. Travel,
// energy, and pop follow from those rates at the chosen landing force.

(function () {
const K_END = 26.5;
const K_RAIL = 37.1;
const K_PAIR = 2 * K_END;
const DESIGN_N = 4000;
const WIRE_MM = 34;
const COIL_MM = 500;
const TURNS = 4.5;
const FREE_MM = 325;
const SOLID_MM = 170;
const REST_AXIS_MM = 314;
const SPAN_MM = 2600;
const OVERALL_MM = 3100;
const MASS_KG = 125;
const BEND_MPA = 674;
const SHEAR_MPA = 71;
const POP_REF_J = 770;
const POP_REF_CM = 37;
const BAR_M = 15.6;

function seriesRate() {
  return 1 / (1 / K_PAIR + 1 / K_RAIL);
}

function at(forceN) {
  const F = Math.max(0, Number(forceN) || 0);
  const coilMm = F / K_PAIR;
  const railMm = F / K_RAIL;
  const travelMm = coilMm + railMm;
  const energyJ = 0.5 * F * travelMm / 1000;
  const axisMm = REST_AXIS_MM - travelMm;
  const endAxisMm = REST_AXIS_MM - coilMm;
  const freeLeftMm = FREE_MM - coilMm;
  return {
    forceN: F,
    coilMm,
    railMm,
    travelMm,
    energyJ,
    rate: seriesRate(),
    popCm: POP_REF_CM * energyJ / POP_REF_J,
    bendMPa: BEND_MPA * F / DESIGN_N,
    shearMPa: SHEAR_MPA * F / DESIGN_N,
    axisMm,
    endAxisMm,
    topMm: axisMm + WIRE_MM / 2,
    endTopMm: endAxisMm + WIRE_MM / 2,
    freeLeftMm,
    aboveSolidMm: freeLeftMm - SOLID_MM,
    bind: freeLeftMm < SOLID_MM
  };
}

globalThis.OnePieceCalc = {
  K_END, K_RAIL, K_PAIR, DESIGN_N, WIRE_MM, COIL_MM, TURNS,
  FREE_MM, SOLID_MM, REST_AXIS_MM, SPAN_MM, OVERALL_MM, MASS_KG,
  BEND_MPA, SHEAR_MPA, POP_REF_J, POP_REF_CM, BAR_M, seriesRate, at
};
})();
