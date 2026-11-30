import { ok } from "./harness.mjs";
import { bootWar } from "../../src/depot/boot.js";
import { tickWar } from "../../src/depot/tick.js";
import { defaultTickInput } from "../../src/depot/api.js";
import { BELL_PERIOD_S } from "../../src/depot/state.js";
import { DROP, dropHolds, stepDrop, markClearance } from "../../src/depot/drop.js";

// ==== 0.7.5: walker drop — the drop =========================================
// The walker begins high over its mark, the war holds while it falls, the
// ground takes a dish where the feet strike, and the war goes on once the
// machine is handed back. Each check is one call or one tick. Seed rolled.
{
  console.log("\n[0.7.5: walker drop — the drop]");
  const SEED = (Date.now() % 1000000) + 1;
  console.log("  fixture seed base", SEED);
  const near = (a, b, e) => Math.abs(a - b) <= e;

  // (a) boot: the walker hangs DROP.height over its mark, in the leap's fall
  const war = bootWar({ seed: SEED, drop: true });
  const { world, run } = war;
  const hull = world.byId.get(run.drop.mechId), m = hull.mechRef;
  const mk = run.drop.mark;
  ok("(a) the drop is in its fall and holds the war", run.drop.phase === "fall" && dropHolds(run));
  ok("(a) the walker hangs over its mark", !!mk && near(hull.pos.x, mk.x, 1e-9) && near(hull.pos.z, mk.z, 1e-9), `${hull.pos.x},${hull.pos.z}`);
  const cell = war.grid.cellAt(mk.x, mk.z);
  ok("(a) the mark is open, dry ground that is not steep", !!cell && !cell.blocked && !cell.water && !cell.ice && !cell.wallId && !cell.steep);
  ok("(a) nothing stands within the mark's clear ground", markClearance(world, m, mk.x, mk.z) >= DROP.clear, `${markClearance(world, m, mk.x, mk.z).toFixed(2)} of ${DROP.clear}`);
  const soleUp = Math.min(m.legs.L.foot.pos.y - m.legs.L.foot.hy, m.legs.R.foot.pos.y - m.legs.R.foot.hy) - world.field.heightAt(mk.x, mk.z);
  ok("(a) its soles are the drop's height off the ground", near(soleUp, DROP.height, 1.5), `${soleUp.toFixed(2)} of ${DROP.height}`);
  ok("(a) it falls by the leap's law with a full store", m.state.mode === "LEAP" && !!m.leap && m.leap.phase === "fly" && m.gasJ === m.gasMax && m.state.spawnDone === true);

  // (b) the same seed hangs the same walker
  const twin = bootWar({ seed: SEED, drop: true });
  const th = twin.world.byId.get(twin.run.drop.mechId);
  ok("(b) a second boot hangs the walker on the same spot", th.pos.x === hull.pos.x && th.pos.y === hull.pos.y && th.pos.z === hull.pos.z, `${th.pos.y}/${hull.pos.y}`);

  // (c) one tick of the fall: the bell stays a full period off, the enemy's till does not move
  run.started = true;
  const till0 = run.reg ? run.reg.scrap : 0, y0 = hull.pos.y;
  tickWar(war, 1 / 60, defaultTickInput());
  ok("(c) after a tick of the fall the bell is a full period off", run.bellAt === world.t + BELL_PERIOD_S && run.bellT === BELL_PERIOD_S && run.bell === 0, `${run.bellAt - world.t}`);
  ok("(c) the enemy's till does not move while the war holds", (run.reg ? run.reg.scrap : 0) === till0, `${till0}`);
  ok("(c) the walker is lower after the tick and still falling", hull.pos.y < y0 && run.drop.phase === "fall", `${y0 - hull.pos.y}`);

  // (d) the strike: the first call with weight on the legs cuts the dish
  const W = m.mass * world.gravity;
  const fx = (m.legs.L.foot.pos.x + m.legs.R.foot.pos.x) / 2, fz = (m.legs.L.foot.pos.z + m.legs.R.foot.pos.z) / 2;
  const g0 = world.field.heightAt(fx, fz);
  m.legs.L.load = 0.2 * W; m.legs.R.load = 0.2 * W;
  const r1 = stepDrop(world, run);
  ok("(d) weight on the legs is the strike", r1 === "struck" && run.drop.struck === true && !!run.drop.crater, `${r1}`);
  ok("(d) the ground under the feet is cut", world.field.heightAt(fx, fz) < g0, `${g0.toFixed(3)} -> ${world.field.heightAt(fx, fz).toFixed(3)}`);
  ok("(d) the strike wounds nothing", hull.hp === hull.maxHp, `${hull.hp}/${hull.maxHp}`);
  const g1 = world.field.heightAt(fx, fz);
  const r2 = stepDrop(world, run);
  ok("(d) the dish is cut once", r2 === null && world.field.heightAt(fx, fz) === g1, `${r2}`);

  // (e) the landing: the leap's law hands the machine back and the war goes on
  m.leap = null;
  const bell1 = run.bellAt;
  const r3 = stepDrop(world, run);
  ok("(e) the machine handed back is the landing", r3 === "down" && run.drop.phase === "down" && run.drop.landedAt === world.t, `${r3}`);
  ok("(e) the war no longer holds", !dropHolds(run));
  world.t += 1;
  const r4 = stepDrop(world, run);
  ok("(e) after the landing the bell's due time stands still", r4 === null && run.bellAt === bell1, `${run.bellAt - bell1}`);

  // (f) the war never holds
  const plain = bootWar({ seed: SEED });
  ok("(f) the war's run holds for no drop", !dropHolds(plain.run) && stepDrop(plain.world, plain.run) === null);
}
