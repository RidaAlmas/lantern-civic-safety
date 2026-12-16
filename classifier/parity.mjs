// Checks that lib/classify.ts gives the same answers as classifier.py.
// Run:  python dump_predictions.py   then   node --experimental-strip-types parity.mjs
import { readFileSync } from "node:fs";
import { detectGaps } from "../lib/classify.ts";
const expected = JSON.parse(readFileSync("python_predictions.json", "utf-8"));
let bad = 0;
for (const [text, py] of Object.entries(expected)) {
  const ts = [...detectGaps(text)].sort();
  if (JSON.stringify(ts) !== JSON.stringify(py)) { bad++; console.log("DIFFERENT:", JSON.stringify(text), "python", py, "typescript", ts); }
}
console.log(bad === 0 ? `OK: TypeScript matches Python on all ${Object.keys(expected).length} texts` : `${bad} differences`);
