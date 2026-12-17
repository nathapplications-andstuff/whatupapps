// Node entry for the conic calculator. The page loads conic-calc.js
// as a classic script so the drawing runs when the HTML file is opened directly.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "conic-calc.js");
const sandbox = {};
vm.runInNewContext(fs.readFileSync(file, "utf8"), sandbox, { filename: file });
const api = sandbox.ConicCalc;

export const K_END = api.K_END;
export const K_RAIL = api.K_RAIL;
export const K_PAIR = api.K_PAIR;
export const DESIGN_N = api.DESIGN_N;
export const WIRE_MM = api.WIRE_MM;
export const BASE_MM = api.BASE_MM;
export const TOP_MM = api.TOP_MM;
export const TURNS = api.TURNS;
export const FREE_MM = api.FREE_MM;
export const SOLID_MM = api.SOLID_MM;
export const REST_AXIS_MM = api.REST_AXIS_MM;
export const SPAN_MM = api.SPAN_MM;
export const OVERALL_MM = api.OVERALL_MM;
export const MASS_KG = api.MASS_KG;
export const BEND_MPA = api.BEND_MPA;
export const SHEAR_MPA = api.SHEAR_MPA;
export const POP_REF_J = api.POP_REF_J;
export const POP_REF_CM = api.POP_REF_CM;
export const BAR_M = api.BAR_M;
export const seriesRate = api.seriesRate;
export const at = api.at;
