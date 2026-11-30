import { readFileSync } from "node:fs";
import { ok } from "./harness.mjs";
import { makeWorld, makeField } from "../../src/engine/core.js";
import { buildMech } from "../../src/engine/mech.js";

// ==== 0.7.3: walker drop — the new walking ==================================
// A walker as built reads the ten numbers the gait search's champion holds,
// each one exactly. The champion is read from its record; nothing is rolled
// because nothing here moves.
{
  console.log("\n[0.7.3: walker drop — the new walking]");
  console.log("  fixture seeds: none (no body moves; the walker is built and read)");
  const champion = JSON.parse(readFileSync(new URL("../../docs/superpowers/perf/gait/785446647/champion.json", import.meta.url), "utf8"));
  const mech = buildMech(makeWorld({ field: makeField(31, 2.0, 1), seed: 1 }), { x: 0, z: 0 });
  const names = Object.keys(champion);
  ok("the champion holds ten numbers", names.length === 10, `${names.length}`);
  for (const g of names) {
    const [a, b] = g.split(".");
    const v = b ? mech[a][b] : mech[a];
    ok(`the built walker reads the champion's ${g}`, v === champion[g], `${v}/${champion[g]}`);
  }
  ok("the step period is the two halves summed", mech.k.stepPeriod === mech.k.tSS + mech.k.tDS, `${mech.k.stepPeriod}`);
}
