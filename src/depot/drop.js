// COLDSNAP — drop.js (0.7.5): WALKER DROP's fall from the sky.
// The walker is set high over its mark at boot and handed to the leap's own
// fall-and-brake law (mechDrop, engine/mech.js). This file owns the mode's
// side of it: the numbers, the held war, and the crater where the feet meet
// the ground. It draws nothing from the seeded stream.
import { explode } from "../engine/core.js";
import { mechDrop } from "../engine/mech.js";
import { BELL_PERIOD_S } from "./state.js";

export const DROP = {
  clear: 6,                                     // meters of open ground about the mark // provisional (F5)
  height: 40,                                   // meters over the mark // provisional (F5)
  blast: { r: 5.0, kv: 3, dmg: 0, crater: 1.2 }, // the strike's dish and its shove; it wounds nothing // provisional (F5)
};

// how near any standing thing may be to the mark, edge to mark, in meters
export function markClearance(world, mech, x, z) {
  let best = 1e9;
  for (const b of world.bodies) {
    if (!b.alive || b.mechRef === mech || mech.links.includes(b)) continue;
    const d = Math.hypot(b.pos.x - x, b.pos.z - z) - Math.max(b.hx || 0, b.hz || 0);
    if (d < best) best = d;
  }
  return best;
}

// the mark: the parked spot if it is clear, else the nearest clear ground in
// rings around it. Clear is open, dry, not steep, and DROP.clear meters from
// anything standing. No ring clear: the parked spot, as the war parked it.
function pickMark(world, grid, mech, x0, z0) {
  const okAt = (x, z) => {
    const c = grid.cellAt(x, z);
    if (!c || c.blocked || c.ice || c.water || c.wallId || c.steep) return false;
    return markClearance(world, mech, x, z) >= DROP.clear;
  };
  if (okAt(x0, z0)) return { x: x0, z: z0 };
  for (let rr = 2; rr <= 30; rr += 2) for (let k = 0; k < 12; k++) {
    const az = (k / 12) * Math.PI * 2;
    const x = x0 + Math.sin(az) * rr, z = z0 + Math.cos(az) * rr;
    if (okAt(x, z)) return { x, z };
  }
  return { x: x0, z: z0 };
}

// boot: lift the parked walker over its mark. Phase "fall" until it meets the ground.
export function startDrop(world, run, grid) {
  const hull = run.drop && run.drop.mechId != null ? world.byId.get(run.drop.mechId) : null;
  if (!hull || !hull.mechRef) return false;
  const mk = pickMark(world, grid, hull.mechRef, hull.pos.x, hull.pos.z);
  run.drop.mark = mk;
  run.drop.phase = "fall";
  hull.homeX = mk.x; hull.homeZ = mk.z;
  mechDrop(world, hull.mechRef, mk.x, mk.z, hull.mechRef.state.heading, DROP.height);
  return true;
}

// true while the war is held: the walker is still coming down.
export function dropHolds(run) { return !!run.drop && run.drop.phase === "fall"; }

// each tick, after the world steps. While the walker falls the bell is held
// a full period off, so the first bell rings a full period after landing.
// The strike: the first tick the legs carry weight, the ground takes its dish.
// The landing: the leap's law has handed the machine back, standing or down.
export function stepDrop(world, run) {
  const d = run.drop;
  if (!d || d.phase !== "fall") return null;
  const hull = d.mechId != null ? world.byId.get(d.mechId) : null;
  const m = hull && hull.mechRef;
  if (!m) { d.phase = "down"; return "down"; }
  run.bellAt = world.t + BELL_PERIOD_S; run.bellT = BELL_PERIOD_S;
  if (!d.struck && m.legs.L.load + m.legs.R.load > 0.3 * m.mass * world.gravity) {
    d.struck = true;
    const fx = (m.legs.L.foot.pos.x + m.legs.R.foot.pos.x) / 2, fz = (m.legs.L.foot.pos.z + m.legs.R.foot.pos.z) / 2;
    explode(world, fx, world.field.heightAt(fx, fz), fz, { ...DROP.blast, kind: "shell", attacker: "player" });
    d.crater = { x: fx, z: fz };
    return "struck";
  }
  if (!m.leap) { d.phase = "down"; d.landedAt = world.t; return "down"; }
  return null;
}
