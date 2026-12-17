// Node entry for the wishbone calculator. The page loads wishbone-calc.js
// as a classic script so the drawing runs when the HTML file is opened directly.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "wishbone-calc.js");
const sandbox = {};
vm.runInNewContext(fs.readFileSync(file, "utf8"), sandbox, { filename: file });
const api = sandbox.WishboneCalc;

export const PIPE_OD = api.PIPE_OD;
export const PIPE_LEN = api.PIPE_LEN;
export const DESIGN_N = api.DESIGN_N;
export const TARGET_STRESS_NOTE = api.TARGET_STRESS_NOTE;
export const WELDS = api.WELDS;
export const STOCK_FRACTION = api.STOCK_FRACTION;
export const POP_REF_J = api.POP_REF_J;
export const POP_REF_CM = api.POP_REF_CM;
export const GEO = api.GEO;
export const WALLS = api.WALLS;
export const pipeSection = api.pipeSection;
export const sleeveWallMm = api.sleeveWallMm;
export const bendingStressMPa = api.bendingStressMPa;
export const recommendedSpan = api.recommendedSpan;
export const governingStress = api.governingStress;
export const stopGeometry = api.stopGeometry;
export const armTip = api.armTip;
export const massKg = api.massKg;
export const sidePushN = api.sidePushN;
export const evaluate = api.evaluate;
