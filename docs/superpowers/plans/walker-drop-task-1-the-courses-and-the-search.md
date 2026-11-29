# WALKER DROP task 1 (0.7.1): the courses and the search, shrunk

Status: SERVED for review. Nothing is built. This replaces the first task 1 plan.

This task adds one measuring script, `scripts/gait-search.mjs`. It changes no game code. The script holds two courses, the score, the breeding, and the fresh-ground proof. Task 2 runs it. The script below was written and run on a scratch copy of the tree at commit `395e739`; the tree itself is untouched.

Suggested model: Sonnet. The script is written and checked; the task copies it in and runs four commands.

## What shrank

| | First plan | This plan |
|---|---|---|
| Numbers tuned | 28 | 10 |
| Courses | march, walking turns, slope, rubble, the hand | march, walking turns |
| Sets, valleys, rounds | 24, 8, 30 | 12, 4, 20 |
| Trials in the search | 5760 | 960 |
| Search cost | 21.1 core-hours | 1.1 core-hours, 17 minutes on 4 cores |
| Proof | 40 valleys, up to 960 legs a set | 20 valleys, 380 legs a set, 20 core-minutes |
| The landing rule | the champion falls 0 times | the champion falls fewer times than the shipped numbers on the same valleys |

The ten numbers: the five that shape a turn (`mech.tune`: `yawSS`, `yawSSd`, `turnDS`, `windCap`, `yawLatch`), the four that place a step and catch a lean (`mech.k`: `tSS`, `kDCM`, `kCapture`, `raibert`), and the speed cap (`mech._govCap`). Each is held between half and double its shipped value. The kept best are 3 sets a round; the parents are the best 6.

## What the smaller search proves and does not prove

- It proves, on 20 valleys the search never walked: how many times the champion falls on the march and on all 18 walking turns, beside the shipped numbers on the same valleys.
- It does not prove no falls. The landing rule is fewer falls than today at no loss of pace. The report states the falls that remain, each by valley, leg, and second.
- It says nothing about rubble, about slopes near the climb limit, or about a thumb's changing stick. None of these is walked.
- It walks only gentle ground: each valley's flattest spot near its middle.
- Eighteen numbers the walker reads are left at their shipped values. A better set may need them.
- A search of 20 rounds over 4 valleys a round is small. Its champion may be luck on its last 4 valleys; the proof on 20 fresh valleys is the guard against that, and it can fail.

## Required reading

- This file, whole.
- `CLAUDE.md`, whole.
- `scripts/mech-experiment.mjs`, lines 1 to 90: the seed law and the log line this script follows.

## What the plan check found

- The script passes `node --check`.
- `twice` printed `identical: true`: one trial run twice in one process and once in a worker gave the same result to the last digit. Valley 37704633, rolled.
- `time` on this 4-core machine: one search trial 4.3 s, one proof trial 29.2 s. The whole search is 1.1 core-hours, 0.29 hours on 4 cores. The proof is 19.5 core-minutes. Valley 641201361, rolled.
- A two-round small search wrote its round files, `state.json`, and `champion.json`. Search seed 845231913, rolled. The carry-on with `--resume` was run on the first plan's script and that code is unchanged.
- The shipped numbers fall often. On valley 913857921 a proof trial fell 9 times in 19 legs. On valley 641201361 a search trial fell once in 3 legs, on the plain march.
- Every name the script reads was found in the tree: `makeWorld`, `makeField`, `stepWorld` (`src/engine/core.js`); `buildDepotTerrain` (`src/depot/mapgen.js`); `buildMech`, `mechCommand`, `respawnMech`, `mechFallen` (`src/engine/mech.js`); `CLIMB_MAX_GRAD` (`src/depot/route.js` line 18); the ten tuned names; `telem.catches`, `thrusters[].cur`, `joints[].shearPk`, `joints[].env`.

## How a trial runs

- A valley is built from its seed as the game builds it. The walker stands on the flattest spot near the middle, rockets on as the war runs them.
- The march is the walk program of `scripts/mech-experiment.mjs`: 120 seconds of straights, turns of 45, 60, and 90 degrees, a sidestep leg, and a reverse leg.
- A walking turn is 4 seconds straight, then a turn of 90, 135, or 180 degrees, left or right, at pace 0.3, 0.45, or 0.6, fed the way the game feeds a stick, without the game's switch to the pivot. The turn has 30 seconds. Then 4 seconds straight. A search trial walks 2 of the 18, drawn by the valley's seed. A proof trial walks all 18.
- A fall ends its leg. The walker is stood up whole at the next leg's start.
- A leg that walks onto ground at or over the climb limit ends there with no fall counted. The count is printed.
- The score: each fall minus 1000; each caught stumble minus 5; each meter of path plus 1; each degree of heading error at a turn's end minus 0.5; rocket push spent, as a share of the most, minus up to 50; the highest joint load past 0.8 of its tearing load, minus 200 per tenth over.

## Steps

**1. Assert the script is absent.** Run `node scripts/gait-search.mjs twice`. It must fail with "Cannot find module". If the file exists, stop.

**2. Assert the base.** Run `git log -1 --format=%s`. It must print `t12 lands in the phase document — 0.6.12, the frame slice, 27/27`. If not, stop.

**3. Create `scripts/gait-search.mjs`** with exactly the content below: 363 lines, sha256 `952821970a94ff71926023b60ae934bfa4733d726fc182bd5bfb25a9f86ace49`. Check with `sha256sum scripts/gait-search.mjs`. A different hash stops the task.

```js
// gait-search.mjs — the walking search (0.7.1). A measuring tool, never run
// in CI. It breeds sets of ten walking numbers, walks each set over two
// courses (the march and the walking turns) on freshly drawn valleys, and
// keeps the sets that walk best.
//
// Seeds are ROLLED fresh at startup from Math.random() (lawful here: this is
// a measuring script, not game logic) and printed first. No seed is written
// into this file. A rerun passes a printed seed back on the command line.
// Every trial appends one line to .superpowers/experiments.log as it lands.
//
// Usage:
//   node scripts/gait-search.mjs time                       one trial, timed; the whole search's cost stated
//   node scripts/gait-search.mjs twice [--seed n]           one trial run twice; prints identical: true|false
//   node scripts/gait-search.mjs search [--seed n] [--rounds 20] [--pop 12] [--valleys 4] [--workers n]
//   node scripts/gait-search.mjs search --resume <dir>      carry on a stopped search from its last whole round
//   node scripts/gait-search.mjs prove --set <file> [--n 20] [--seeds a,b,c] [--workers n]
import { appendFileSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import { makeWorld, makeField, stepWorld } from "../src/engine/core.js";
import { buildDepotTerrain } from "../src/depot/mapgen.js";
import { buildMech, mechCommand, respawnMech, mechFallen } from "../src/engine/mech.js";
import { CLIMB_MAX_GRAD } from "../src/depot/route.js";

const EXPERIMENTS_LOG = new URL("../.superpowers/experiments.log", import.meta.url);
const OUT_ROOT = new URL("../.superpowers/gait-search/", import.meta.url);
const DT = 1 / 120;

// ---- the numbers a set holds. Every name is read by the engine today. ----
const TUNE_KEYS = ["yawSS", "yawSSd", "turnDS", "windCap", "yawLatch"];
const K_KEYS = ["tSS", "kDCM", "kCapture", "raibert"];
const TOP_KEYS = ["_govCap"];
export const GENES = [...TUNE_KEYS.map((k) => "tune." + k), ...K_KEYS.map((k) => "k." + k), ...TOP_KEYS];
// the number the engine falls back to when unset (mech.js line 1358)
const UNSET = { "_govCap": 0.62 };

function readGene(mech, g) {
  const [a, b] = g.split(".");
  const v = b ? mech[a][b] : mech[a];
  return v == null ? UNSET[g] : v;
}
function writeSet(mech, set) {
  for (const g of GENES) {
    const [a, b] = g.split(".");
    if (b) mech[a][b] = set[g]; else mech[a] = set[g];
  }
  mech.k.stepPeriod = mech.k.tSS + mech.k.tDS; // the way mech.js lines 759-760 do
}
function shippedSet() {
  const field = makeField(31, 2.0, 1);
  const world = makeWorld({ field, seed: 1 });
  const mech = buildMech(world, { x: 0, z: 0 });
  const set = {};
  for (const g of GENES) set[g] = readGene(mech, g);
  return set;
}
function boundsOf(base) {
  const B = {};
  for (const g of GENES) B[g] = { lo: base[g] * 0.5, hi: base[g] * 2 };
  return B;
}

// ---- a small generator whose whole state is one number, so a search can stop and carry on ----
function gen(state) {
  const G = { s: state >>> 0 };
  G.next = () => {
    G.s = (G.s + 0x6d2b79f5) >>> 0;
    let t = G.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  G.gauss = () => { let u = 0; while (u === 0) u = G.next(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * G.next()); };
  G.int = (n) => Math.floor(G.next() * n);
  return G;
}
const rollSeed = () => Math.floor(Math.random() * 1_000_000_000);

// ---- the ground ----
function gradAt(field, x, z) {
  const e = 1.0;
  return Math.hypot(field.heightAt(x + e, z) - field.heightAt(x - e, z), field.heightAt(x, z + e) - field.heightAt(x, z - e)) / (2 * e);
}
function maxGradIn(field, x, z, r) {
  let m = 0;
  for (let dz = -r; dz <= r; dz += 2) for (let dx = -r; dx <= r; dx += 2) {
    if (dx * dx + dz * dz > r * r) continue;
    const g = gradAt(field, x + dx, z + dz);
    if (g > m) m = g;
  }
  return m;
}
// the pad: the spot nearest the valley's middle whose ground stays gentle for 16 m around
function findPad(field) {
  const pts = [];
  for (let z = -60; z <= 60; z += 4) for (let x = -60; x <= 60; x += 4) pts.push({ x, z, d: x * x + z * z });
  pts.sort((a, b) => a.d - b.d || a.z - b.z || a.x - b.x);
  for (const lim of [0.2, 0.3, CLIMB_MAX_GRAD]) for (const p of pts) if (maxGradIn(field, p.x, p.z, 16) < lim) return { x: p.x, z: p.z, lim };
  return { x: 0, z: -30, lim: null };
}

// ---- one leg: stand two seconds, then follow the feed until it ends, the walker falls, or the ground turns steep ----
const wrapPi = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
function runLeg(world, mech, acc, name, x, z, yaw, seconds, feed) {
  respawnMech(world, mech, x, z, yaw, { mend: true });
  const c0 = mech.telem.catches;
  let t = 0, path = 0, px = mech.hull.pos.x, pz = mech.hull.pos.z, n = 0, fell = false, left = false, burn = 0, burnN = 0;
  const total = seconds + 2;
  while (t < total) {
    const cmd = t < 2 ? { travel: 0, lateral: 0 } : feed(t - 2, mech);
    if (cmd === null) break;
    mechCommand(mech, cmd);
    world.events.length = 0;
    stepWorld(world);
    t += DT; n++;
    for (const th of mech.thrusters) { burn += th.cur; burnN++; }
    if (mechFallen(mech)) { fell = true; break; }
    if (n % 30 === 0) {
      const hx = mech.hull.pos.x, hz = mech.hull.pos.z;
      path += Math.hypot(hx - px, hz - pz); px = hx; pz = hz;
      if (gradAt(world.field, hx, hz) >= CLIMB_MAX_GRAD) { left = true; break; }
    }
  }
  let strain = 0;
  for (const j of mech.joints) { const s = (j.shearPk || 0) / (j.env * 1.75); if (s > strain) strain = s; }
  acc.legs.push({ name, fell, left, t: +(t.toFixed(2)), path: +(path.toFixed(3)), catches: mech.telem.catches - c0, strain: +(strain.toFixed(4)) });
  acc.falls += fell ? 1 : 0;
  acc.catches += mech.telem.catches - c0;
  acc.path += path;
  acc.burn += burn; acc.burnN += burnN;
  if (strain > acc.strain) acc.strain = strain;
  return !fell;
}
// the game's own way of turning a walker from a stick: a wanted heading led at most half a radian past
// where it faces (DepotGame.jsx feedMechCommands, lines 871-887), without the game's switch to the pivot
function ledHeading(mech, want) {
  const lead = Math.max(-0.5, Math.min(0.5, wrapPi(want - mech.state.heading)));
  return mech.state.heading + lead;
}

// ---- course 1, the march: the walk program of scripts/mech-experiment.mjs lines 53-66, as data ----
function marchProgram() {
  let heading = 0;
  const prog = [];
  prog.push([20, { travel: 0.5 }]);
  heading += Math.PI / 2; prog.push([15, { travel: 0.55, heading }]);
  prog.push([15, { travel: 0.6 }]);
  heading -= Math.PI / 3; prog.push([15, { travel: 0.5, heading }]);
  prog.push([15, { travel: 0.4, lateral: 0.3 }]);
  heading += Math.PI / 4; prog.push([15, { travel: 0.55, heading }]);
  prog.push([10, { travel: -0.3 }]);
  heading -= Math.PI / 2; prog.push([15, { travel: 0.5, heading }]);
  return prog;
}
function courseMarch(world, mech, acc, pad) {
  const prog = marchProgram();
  const ends = []; let s = 0;
  for (const [dur] of prog) { s += dur; ends.push(s); }
  const before = acc.path;
  runLeg(world, mech, acc, "march", pad.x, pad.z, 0, s, (t) => {
    let i = 0; while (i < ends.length - 1 && t >= ends[i]) i++;
    return { lateral: 0, ...prog[i][1] };
  });
  const leg = acc.legs[acc.legs.length - 1];
  acc.marchPace = leg.t > 2 ? (acc.path - before) / (leg.t - 2) : 0;
}

// ---- course 2, the turns: a sustained turn while walking ----
export const TURN_LEGS = [];
for (const deg of [90, 135, 180]) for (const dir of [1, -1]) for (const pace of [0.3, 0.45, 0.6]) TURN_LEGS.push({ deg, dir, pace });
function courseTurn(world, mech, acc, pad, L) {
  const goal = (L.dir * L.deg * Math.PI) / 180;
  let want = 0, done = -1;
  const ok = runLeg(world, mech, acc, `turn${L.dir > 0 ? "+" : "-"}${L.deg}@${L.pace}`, pad.x, pad.z, 0, 4 + 30 + 4, (t, m) => {
    if (t < 4) return { travel: L.pace, lateral: 0, heading: 0 };
    if (done < 0) {
      want += Math.sign(goal - want) * Math.min(Math.abs(goal - want), 0.7 * DT);
      if (Math.abs(wrapPi(goal - m.state.heading)) < 0.1 || t > 34) done = t;
      return { travel: L.pace, lateral: 0, heading: ledHeading(m, want) };
    }
    if (t - done > 4) return null;
    return { travel: L.pace, lateral: 0, heading: ledHeading(m, goal) };
  });
  if (ok) acc.headErr += Math.abs(wrapPi(goal - mech.state.heading)) * 180 / Math.PI;
}

// ---- one trial: one set, one valley, two courses, one score ----
export function runTrial(set, seed, full) {
  const field = makeField(181, 2.0, seed);
  buildDepotTerrain(field, seed);
  const world = makeWorld({ field, seed });
  const pad = findPad(field);
  const mech = buildMech(world, { x: pad.x, z: pad.z });
  mech.thrustersOn = true; mech.thrustAssist = true; // as the war runs it (src/depot/muster.js line 169)
  writeSet(mech, set);
  const acc = { legs: [], falls: 0, catches: 0, path: 0, headErr: 0, burn: 0, burnN: 0, strain: 0, marchPace: 0 };
  courseMarch(world, mech, acc, pad);
  let turns = TURN_LEGS;
  if (!full) { // a search trial walks two of the eighteen turns, drawn by the valley; the proof walks all
    const R = gen((seed ^ 0x51ed270b) >>> 0), pool = TURN_LEGS.slice(); turns = [];
    for (let i = 0; i < 2; i++) turns.push(pool.splice(R.int(pool.length), 1)[0]);
  }
  for (const L of turns) courseTurn(world, mech, acc, pad, L);
  const burnShare = acc.burnN ? acc.burn / acc.burnN : 0;
  const score = -1000 * acc.falls - 5 * acc.catches + acc.path - 0.5 * acc.headErr - 50 * burnShare - 2000 * Math.max(0, acc.strain - 0.8);
  return {
    seed, score: +(score.toFixed(3)), falls: acc.falls, catches: acc.catches, path: +(acc.path.toFixed(2)), headErr: +(acc.headErr.toFixed(1)),
    burnShare: +(burnShare.toFixed(4)), strain: +(acc.strain.toFixed(4)), marchPace: +(acc.marchPace.toFixed(4)),
    left: acc.legs.filter((l) => l.left).length, padLim: pad.lim, legs: acc.legs,
  };
}

// ---- the workers: each runs trials it is handed and sends the result back by its index ----
if (!isMainThread) {
  parentPort.on("message", (m) => parentPort.postMessage({ i: m.i, r: runTrial(m.set, m.seed, m.full) }));
}
function runAll(jobs, workers, onDone) {
  return new Promise((resolve, reject) => {
    const out = new Array(jobs.length);
    let next = 0, live = 0, done = 0;
    if (!jobs.length) return resolve(out);
    const pool = [];
    const feedW = (w) => {
      if (next >= jobs.length) { if (--live === 0 && done === jobs.length) resolve(out); w.terminate(); return; }
      const i = next++; w.postMessage({ i, ...jobs[i] });
    };
    for (let k = 0; k < Math.min(workers, jobs.length); k++) {
      const w = new Worker(fileURLToPath(import.meta.url));
      live++; pool.push(w);
      w.on("message", ({ i, r }) => { out[i] = r; done++; onDone && onDone(jobs[i], r); feedW(w); });
      w.on("error", reject);
      feedW(w);
    }
  });
}
function logTrial(label, r) {
  appendFileSync(EXPERIMENTS_LOG, `${new Date().toISOString()} gait-search ${label} seed=${r.seed} score=${r.score} falls=${r.falls} catches=${r.catches} path=${r.path} headErr=${r.headErr} burnShare=${r.burnShare} strain=${r.strain} marchPace=${r.marchPace} left=${r.left} fellOn=${r.legs.filter((l) => l.fell).map((l) => l.name + "@" + l.t).join("|") || "-"}\n`);
}

// ---- the breeding ----
function nudge(set, B, R) {
  const c = { ...set };
  for (const g of GENES) if (R.next() < 0.3) c[g] = Math.max(B[g].lo, Math.min(B[g].hi, c[g] + R.gauss() * 0.1 * (B[g].hi - B[g].lo)));
  return c;
}
function breed(ranked, B, R, pop) {
  const nextPop = ranked.slice(0, 3).map((s) => ({ ...s }));
  const parents = ranked.slice(0, 6);
  while (nextPop.length < pop) {
    const a = parents[R.int(parents.length)], b = parents[R.int(parents.length)], c = {};
    for (const g of GENES) c[g] = R.next() < 0.5 ? a[g] : b[g];
    nextPop.push(nudge(c, B, R));
  }
  return nextPop;
}

function flag(rest, name, dflt) { const i = rest.indexOf("--" + name); return i >= 0 ? rest[i + 1] : dflt; }

async function search(rest) {
  const base = shippedSet(), B = boundsOf(base);
  let S;
  const resume = flag(rest, "resume", null);
  if (resume) {
    S = JSON.parse(readFileSync(new URL("state.json", new URL(resume.replace(/\/?$/, "/"), "file://" + process.cwd() + "/")), "utf8"));
    console.log(`resuming search seed ${S.searchSeed} at round ${S.round + 1}`);
  } else {
    const seedArg = flag(rest, "seed", null);
    const searchSeed = seedArg != null ? Number(seedArg) : rollSeed();
    console.log(`search seed: ${searchSeed}${seedArg != null ? " (passed back)" : " (rolled)"}`);
    const R0 = gen(searchSeed);
    const pop = Number(flag(rest, "pop", 12));
    const sets = [base];
    while (sets.length < pop) sets.push(nudge(base, B, R0));
    S = { searchSeed, rng: R0.s, round: 0, rounds: Number(flag(rest, "rounds", 20)), pop, valleys: Number(flag(rest, "valleys", 4)), sets, history: [] };
  }
  const workers = Number(flag(rest, "workers", cpus().length));
  const dir = new URL(`${S.searchSeed}/`, OUT_ROOT);
  mkdirSync(dir, { recursive: true });
  const R = gen(S.rng);
  while (S.round < S.rounds) {
    const seeds = []; for (let v = 0; v < S.valleys; v++) seeds.push(R.int(1_000_000_000));
    const jobs = [];
    for (let si = 0; si < S.sets.length; si++) for (const seed of seeds) jobs.push({ si, set: S.sets[si], seed, full: false });
    const res = await runAll(jobs, workers, (job, r) => logTrial(`search=${S.searchSeed} round=${S.round + 1} set=${job.si}`, r));
    const tally = S.sets.map((set, si) => {
      const rows = res.filter((_, i) => jobs[i].si === si);
      return { si, set, score: rows.reduce((a, r) => a + r.score, 0), falls: rows.reduce((a, r) => a + r.falls, 0), pace: rows.reduce((a, r) => a + r.marchPace, 0) / rows.length };
    });
    tally.sort((a, b) => b.score - a.score || a.si - b.si);
    const best = tally[0];
    S.round++;
    S.history.push({ round: S.round, seeds, bestScore: +best.score.toFixed(2), bestFalls: best.falls, bestPace: +best.pace.toFixed(4), allFalls: tally.reduce((a, t) => a + t.falls, 0) });
    console.log(`round ${S.round}/${S.rounds} valleys=${seeds.join(",")} best score=${best.score.toFixed(1)} falls=${best.falls} pace=${best.pace.toFixed(3)} | all sets' falls=${S.history[S.history.length - 1].allFalls}`);
    writeFileSync(new URL(`round-${String(S.round).padStart(2, "0")}.json`, dir), JSON.stringify({ round: S.round, seeds, tally }, null, 1));
    writeFileSync(new URL("champion.json", dir), JSON.stringify(best.set, null, 1));
    S.sets = S.round < S.rounds ? breed(tally.map((t) => t.set), B, R, S.pop) : tally.map((t) => t.set);
    S.rng = R.s;
    writeFileSync(new URL("state.json", dir), JSON.stringify(S));
  }
  console.log(`search done. champion: ${fileURLToPath(new URL("champion.json", dir))}`);
}

async function prove(rest) {
  const file = flag(rest, "set", null);
  if (!file) { console.error("prove needs --set <file>"); process.exit(1); }
  const champ = JSON.parse(readFileSync(file, "utf8"));
  for (const g of GENES) if (typeof champ[g] !== "number") { console.error(`the set is missing ${g}`); process.exit(1); }
  const base = shippedSet();
  const seedsArg = flag(rest, "seeds", null);
  const n = Number(flag(rest, "n", 20));
  const seeds = seedsArg ? seedsArg.split(",").map(Number) : Array.from({ length: n }, rollSeed);
  console.log(`proof valleys${seedsArg ? " (passed back)" : " (rolled)"}: ${seeds.join(",")}`);
  const jobs = [];
  for (const seed of seeds) { jobs.push({ who: "champion", set: champ, seed, full: true }); jobs.push({ who: "shipped", set: base, seed, full: true }); }
  const res = await runAll(jobs, Number(flag(rest, "workers", cpus().length)), (job, r) => logTrial(`prove who=${job.who}`, r));
  const sum = (who) => {
    const rows = res.filter((_, i) => jobs[i].who === who);
    return { runs: rows.reduce((a, r) => a + r.legs.length, 0), falls: rows.reduce((a, r) => a + r.falls, 0), catches: rows.reduce((a, r) => a + r.catches, 0), pace: rows.reduce((a, r) => a + r.marchPace, 0) / rows.length, left: rows.reduce((a, r) => a + r.left, 0), rows };
  };
  const C = sum("champion"), P = sum("shipped");
  for (const [who, T] of [["champion", C], ["shipped", P]]) {
    console.log(`${who}: legs walked=${T.runs} falls=${T.falls} catches=${T.catches} mean march pace=${T.pace.toFixed(4)} m/s legs ended on steep ground=${T.left}`);
    for (const r of T.rows) for (const l of r.legs) if (l.fell) console.log(`  FELL ${who} valley=${r.seed} leg=${l.name} second=${l.t}`);
  }
  const pass = C.falls < P.falls && C.pace >= P.pace;
  console.log(`${pass ? "PASS" : "FAIL"} champion falls=${C.falls} against shipped ${P.falls} (must be fewer), pace ${C.pace.toFixed(4)} against shipped ${P.pace.toFixed(4)} (must not be under)`);
  process.exit(pass ? 0 : 1);
}

if (isMainThread && process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [, , cmd, ...rest] = process.argv;
  if (cmd === "time") {
    const seed = rollSeed();
    console.log(`rolled valley: ${seed}`);
    const set = shippedSet();
    const t0 = Date.now(); const a = runTrial(set, seed, false); const tS = (Date.now() - t0) / 1000;
    const t1 = Date.now(); const b = runTrial(set, seed, true); const tF = (Date.now() - t1) / 1000;
    logTrial("time search-trial", a); logTrial("time proof-trial", b);
    const w = cpus().length;
    console.log(`one search trial: ${tS.toFixed(1)} s. one proof trial: ${tF.toFixed(1)} s. cores here: ${w}.`);
    console.log(`the search (12 sets x 4 valleys x 20 rounds = 960 trials): ${(960 * tS / 3600).toFixed(1)} core-hours, ${(960 * tS / 3600 / w).toFixed(2)} hours on ${w} cores.`);
    console.log(`the proof (20 valleys x 2 sets = 40 trials): ${(40 * tF / 60).toFixed(1)} core-minutes.`);
    console.log(`shipped numbers on this valley: score=${a.score} falls=${a.falls} catches=${a.catches} path=${a.path} fellOn=${a.legs.filter((l) => l.fell).map((l) => l.name).join("|") || "-"}`);
  } else if (cmd === "twice") {
    const seedArg = flag(rest, "seed", null);
    const seed = seedArg != null ? Number(seedArg) : rollSeed();
    console.log(`valley: ${seed}${seedArg != null ? " (passed back)" : " (rolled)"}`);
    const set = shippedSet();
    const a = JSON.stringify(runTrial(set, seed, false)), b = JSON.stringify(runTrial(set, seed, false));
    const [c] = await runAll([{ set, seed, full: false }], 1);
    console.log(`identical: ${a === b && a === JSON.stringify(c)}`);
    console.log(a);
    process.exit(a === b && a === JSON.stringify(c) ? 0 : 1);
  } else if (cmd === "search") {
    await search(rest);
  } else if (cmd === "prove") {
    await prove(rest);
  } else {
    console.error("usage: time | twice [--seed n] | search [--seed n] [--rounds 20] [--pop 12] [--valleys 4] [--workers n] | search --resume <dir> | prove --set <file> [--n 20] [--seeds a,b,c]");
    process.exit(1);
  }
}
```

**4. Syntax.** Run `node --check scripts/gait-search.mjs`. It must print nothing and exit 0.

**5. Same run, same answer.** Run `node scripts/gait-search.mjs twice`. It must print `identical: true` and exit 0. Report the rolled valley.

**6. The cost.** Run `node scripts/gait-search.mjs time`. Report its five lines whole. If the search line says more than 2 hours on this machine's cores, stop and report.

**7. The small search.** Run `node scripts/gait-search.mjs search --rounds 2 --pop 8 --valleys 1`. It must print two round lines and `search done`. The folder `.superpowers/gait-search/<search seed>/` must hold `round-01.json`, `round-02.json`, `state.json`, and `champion.json`. Report the rolled search seed. Then delete that folder; it is a check, not a record.

**8. The plan documents enter the tree.** Copy `/mnt/project-files/walker-drop/2026-11-29-coldsnap-walker-drop-phase.md` and `/mnt/project-files/walker-drop/walker-drop-task-1-the-courses-and-the-search.md` into `docs/superpowers/plans/`.

**9. The mark.** In `src/version.js` change `export const MK = "0.6.12";` to `export const MK = "0.7.1";`.

**10. The gates.** Run `npm ci`, then `node scripts/gate.mjs depot-lint`, then `npm run build`, then start `npm run preview` and run `SMOKE_ONLY=start,phone node scripts/gate.mjs smoke`. Where `/usr/bin/chromium` is absent, set `CHROME_BIN` to the machine's Chromium first. Both gates must be green. Any failure stops the task.

**11. The landing.** Commit on branch `claude/project-thread-w5x9i3` with the subject `the courses and the search, 0.7.1`. `.superpowers/experiments.log` and `.superpowers/gait-search/` stay out of the commit. In the phase document set T1's status to `LANDED — mark 0.7.1` with the gate counts, commit with the subject `t1 lands in the phase document — 0.7.1, the courses and the search`, and push the branch. `main` is not touched: the site does not change until the branch is merged.

## Acceptance

- Step 3's hash matches.
- Step 5 prints `identical: true`.
- Step 7's four files exist before the folder is deleted.
- depot-lint green; smoke `start,phone` green and showing mark 0.7.1.

## The report

One line of outcome, then: the read confirmation; the rolled valley of step 5; step 6's five lines; the rolled search seed of step 7; each gate's line from `.superpowers/gates.log`; the two commit hashes; every deviation as its own labeled line.
