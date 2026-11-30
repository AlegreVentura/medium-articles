// Compares the browser simulator with the Python one on 204 layouts: node tests/check_sim.js
const fs = require("fs");
const path = require("path");
globalThis.window = globalThis;
for (const file of ["data/simdata.js", "sim.js"]) {
  new Function(fs.readFileSync(path.join(__dirname, "..", file), "utf8"))();
}
const sim = window.WolmartSimulator.makeSimulator(window.WOLMART);
const expected = JSON.parse(fs.readFileSync(path.join(__dirname, "expected.json"), "utf8"));
const groups = window.WOLMART.groups.map((g) => g.key);
let bad = 0;
const start = Date.now();
for (const [i, c] of expected.entries()) {
  const r = sim.evaluate(c.layout);
  const sameGroups = groups.every((g, k) => r.byGroup[k] === c.by_group[g]);
  if (r.total !== c.total || r.list !== c.list || !sameGroups) {
    bad += 1;
    if (bad <= 5) console.log("mismatch", i, r.total, c.total, r.list, c.list);
  }
}
console.log(`${expected.length - bad} of ${expected.length} layouts match, ${((Date.now() - start) / expected.length).toFixed(1)} ms per layout`);
process.exit(bad ? 1 : 0);
