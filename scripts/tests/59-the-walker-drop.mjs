import { ok } from "./harness.mjs";
import { bootWar } from "../../src/depot/boot.js";
import { tickWar } from "../../src/depot/tick.js";
import { defaultTickInput } from "../../src/depot/api.js";
import { checkDepotBreach } from "../../src/depot/state.js";

// ==== 0.7.4: walker drop — the door and the mode ============================
// One walker for the player and nothing else; the enemy as the war fields it.
// Seed rolled each run.
{
  console.log("\n[0.7.4: walker drop — the door and the mode]");
  const SEED = (Date.now() % 1000000) + 1;
  console.log("  fixture seed base", SEED);
  const count = (w, f) => w.bodies.reduce((n, b) => n + (f(b) ? 1 : 0), 0);

  // (a) the mode: one living walker on the player's side, no draft, no purse
  const drop = bootWar({ seed: SEED, drop: true });
  const wk = drop.run.drop && drop.run.drop.mechId != null ? drop.world.byId.get(drop.run.drop.mechId) : null;
  ok("(a) the drop's run carries its flag and a walker", !!drop.run.drop && !!wk, `${drop.run.drop && drop.run.drop.mechId}`);
  ok("(a) the walker is a living mech on the player's side", !!wk && wk.kind === "mech" && wk.team === 1 && wk.alive && !!wk.mechRef);
  ok("(a) no draft and no purse", drop.run.draft === null && drop.run.resources === 0, `${drop.run.draft}/${drop.run.resources}`);
  ok("(a) the player fields no men, towers, or hulls", count(drop.world, (b) => b.team === 1 && (b.kind === "unit" || b.kind === "tower" || b.kind === "vehicle")) === 0);

  // (b) the war is untouched: no flag on its run, the same enemy at the same seed
  const war = bootWar({ seed: SEED });
  ok("(b) the war's run carries no drop key", !("drop" in war.run));
  const foe = (w) => count(w.world, (b) => b.team === 2 && b.alive);
  ok("(b) the enemy stands the same bodies in both", foe(war) === foe(drop), `${foe(war)}/${foe(drop)}`);
  ok("(b) the enemy's draft is the same in both", JSON.stringify(war.run.foe) === JSON.stringify(drop.run.foe));
  ok("(b) the enemy's commander is the same in both", war.run.cmdr === drop.run.cmdr, `${war.run.cmdr}/${drop.run.cmdr}`);

  // (c) the same seed boots the same drop
  const drop2 = bootWar({ seed: SEED, drop: true });
  const wk2 = drop2.world.byId.get(drop2.run.drop.mechId);
  ok("(c) a second boot parks the walker on the same spot", !!wk && !!wk2 && wk.pos.x === wk2.pos.x && wk.pos.z === wk2.pos.z, wk && wk2 ? `${wk.pos.x},${wk.pos.z} / ${wk2.pos.x},${wk2.pos.z}` : "");

  // (d) the old depot is not the player's life in the drop; it is in the war
  const dS = { drop: {}, gameOver: false, victory: false };
  ok("(d) a flattened depot does not end the drop", checkDepotBreach(dS, 0) === false && !dS.gameOver && !dS.breach);
  const wS = { gameOver: false, victory: false };
  ok("(d) a flattened depot ends the war", checkDepotBreach(wS, 0) === true && wS.gameOver && wS.breach);

  // (e) the walker is the player's life: one tick with it standing, one with it dead
  drop.run.started = true;
  tickWar(drop, 1 / 60, defaultTickInput());
  ok("(e) with the walker standing the drop goes on", !drop.run.gameOver && !drop.run.walkerLost);
  wk.alive = false;
  tickWar(drop, 1 / 60, defaultTickInput());
  ok("(e) the walker dead, the drop is lost", drop.run.gameOver === true && drop.run.walkerLost === true && !drop.run.victory);
}
