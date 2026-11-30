// COLDSNAP — depot-test: the gate keeps its name (P7 T22). The suite lives
// in scripts/tests/, one file per era, imported IN ORDER — import order is
// execution order and matches the old file top to bottom.
//
// DEVIATION from the plan's literal Step 4 code (reported): several era
// files carry a bare `await import(...)` moved verbatim from the original
// monolithic file (rule 3/4 — block bodies untouched). Node does not block a
// STATICALLY-imported sibling module from starting before an earlier
// sibling's top-level await resolves — verified with a 3-line repro — so
// plain `import "./tests/0N-*.mjs";` lines reorder output relative to the
// original file. Each era file is imported dynamically and AWAITED in turn
// instead; this restores the exact original top-to-bottom order. harness.mjs
// owns ok(), the counters, and the exit; nothing here runs a test.
import { finish } from "./tests/harness.mjs";
await import("./tests/harness.mjs");
await import("./tests/shared.mjs");
await import("./tests/01-engine-era.mjs");
await import("./tests/02-front-f1.mjs");
await import("./tests/03-bell-polish.mjs");
await import("./tests/04-vision-command-possession.mjs");
await import("./tests/05-the-front.mjs");
await import("./tests/06-troops-physics.mjs");
await import("./tests/07-armor-demolition.mjs");
await import("./tests/08-debug-pass.mjs");
await import("./tests/09-reorg.mjs");
await import("./tests/10-command-refit.mjs");
await import("./tests/11-hiring-hall.mjs");
await import("./tests/12-the-mech.mjs");
await import("./tests/13-the-score.mjs");
await import("./tests/14-the-placement-law.mjs");
await import("./tests/15-the-open-siege.mjs");
await import("./tests/16-the-deep-floor.mjs");
await import("./tests/17-the-davy-crockett.mjs");
await import("./tests/18-the-green-fog.mjs");
await import("./tests/19-the-atomic-look.mjs");
await import("./tests/20-the-possessed-trigger.mjs");
await import("./tests/21-the-broken-ridge.mjs");
await import("./tests/22-the-tesla-coil.mjs");
await import("./tests/23-the-sandbox.mjs");
await import("./tests/24-the-quartermaster.mjs");
await import("./tests/25-the-teaching-cards.mjs");
await import("./tests/26-the-ground-pays.mjs");
await import("./tests/27-the-urgency-law.mjs");
await import("./tests/28-the-earned-muster.mjs");
await import("./tests/29-the-lobbed-shell.mjs");
await import("./tests/30-the-tightest-arc.mjs");
await import("./tests/31-the-lit-roof.mjs");
await import("./tests/32-the-commanders-eye.mjs");
await import("./tests/33-the-settled-ground.mjs");
await import("./tests/34-the-standing-tree.mjs");
await import("./tests/35-the-armor-attack.mjs");
await import("./tests/36-the-screen-select.mjs");
await import("./tests/37-the-order-chain.mjs");
await import("./tests/38-the-chain-builder.mjs");
await import("./tests/39-the-visible-chain.mjs");
await import("./tests/40-the-escort-link.mjs");
await import("./tests/41-the-queued-line.mjs");
await import("./tests/42-the-credit-trail.mjs");
await import("./tests/43-the-roster.mjs");
await import("./tests/44-the-suspension.mjs");
await import("./tests/45-the-jeep.mjs");
await import("./tests/46-the-jeep-refit.mjs");
await import("./tests/47-the-symmetric-jeep.mjs");
await import("./tests/48-the-outbreak.mjs");
await import("./tests/49-the-people.mjs");
await import("./tests/50-the-senses.mjs");
await import("./tests/51-the-people-indoors.mjs");
await import("./tests/52-the-short-lists.mjs");
await import("./tests/53-the-fast-dead-and-the-sick-clock.mjs");
await import("./tests/54-the-davy-bench.mjs");
await import("./tests/55-the-live-lists.mjs");
await import("./tests/56-the-bang.mjs");
await import("./tests/57-the-frame-slice.mjs");
await import("./tests/58-the-new-walking.mjs");
await import("./tests/59-the-walker-drop.mjs");
await import("./tests/60-the-drop.mjs");
finish();
