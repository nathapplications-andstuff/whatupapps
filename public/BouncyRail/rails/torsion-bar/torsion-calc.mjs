// Node entry for the torsion-bar calculator. The page loads torsion-calc.js
// as a classic script so the drawing runs when the HTML file is opened directly.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "torsion-calc.js");
const sandbox = {};
vm.runInNewContext(fs.readFileSync(file, "utf8"), sandbox, { filename: file });
const api = sandbox.TorsionCalc;

export const G_PA = api.G_PA;
export const STEEL = api.STEEL;
export const DESIGN_N = api.DESIGN_N;
export const POP_REF_J = api.POP_REF_J;
export const POP_REF_CM = api.POP_REF_CM;
export const PIPE_OD = api.PIPE_OD;
export const PIPE_LEN = api.PIPE_LEN;
export const PHI_LAND_DEG = api.PHI_LAND_DEG;
export const GEO = api.GEO;
export const WALLS = api.WALLS;
export const barRate = api.barRate;
export const shearStressMPa = api.shearStressMPa;
export const pipeSection = api.pipeSection;
export const governingStress = api.governingStress;
export const bumpPhi = api.bumpPhi;
export const massKg = api.massKg;
export const pose = api.pose;
export const strokeClearanceMm = api.strokeClearanceMm;
export const evaluate = api.evaluate
