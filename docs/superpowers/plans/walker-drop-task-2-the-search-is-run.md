# WALKER DROP task 2 (0.7.2): the search is run

Status: SERVED for review. Nothing is run.

This task runs the search of task 1 once at its shipped sizes, proves its champion on 20 fresh valleys beside today's numbers, and files the record. It changes no game code and writes no new code. Whether the champion passes or fails the proof, the task lands: the result is the record. The champion's numbers enter the engine only in task 3, on its own plan.

Suggested model: Sonnet. The task runs two commands and files what they print.

## Required reading

- This file, whole.
- `CLAUDE.md`, whole.
- `scripts/gait-search.mjs`, lines 1 to 16: the usage.

## What is run

- The search: 12 sets, 4 valleys a round, 20 rounds, 960 trials. Measured at task 1's landing: 1.3 core-hours, 0.32 hours on 4 cores.
- The proof: 20 fresh valleys, the champion and today's numbers, 19 legs a valley, 380 legs a set. Measured: 18 core-minutes.
- Both roll their own seeds and print them first. No seed is chosen.

## What the proof's line means

- `PASS`: the champion fell fewer times than today's numbers on the same 20 valleys, and its mean march pace is not under theirs.
- `FAIL`: either does not hold. Nothing enters the engine. The phase stops at this task's report.
- Neither line says the walker no longer falls. The falls that remain are listed by valley, leg, and second.

## Steps

**1. Assert the base.** Run `git log -1 --format=%s`. It must print `t1 lands in the phase document — 0.7.1, the courses and the search`. Run `sha256sum scripts/gait-search.mjs`. It must print `952821970a94ff71926023b60ae934bfa4733d726fc182bd5bfb25a9f86ace49`. If either differs, stop.

**2. Assert no search is on file.** `.superpowers/gait-search/` must be absent or empty, and `docs/superpowers/perf/gait/` must be absent. If not, stop.

**3. The search.** Run `node scripts/gait-search.mjs search`, keeping everything it prints in `.superpowers/gait-search/search.txt`. It must print `search seed: <n> (rolled)`, twenty round lines, and `search done`. If the run is cut off, carry it on with `node scripts/gait-search.mjs search --resume .superpowers/gait-search/<n>`, adding what it prints to the same file, and report the cut as a deviation. Any other failure stops the task.

**4. The proof.** Run `node scripts/gait-search.mjs prove --set .superpowers/gait-search/<n>/champion.json`, keeping everything it prints in `.superpowers/gait-search/proof.txt`. It must print `proof valleys (rolled):` with 20 seeds, one line for `champion`, one line for `shipped`, a `FELL` line for every fall, and a last line starting `PASS` or `FAIL`. Exit code 0 with `PASS` and exit code 1 with `FAIL` are both results. Any other ending stops the task.

**5. The record.** Make `docs/superpowers/perf/gait/<n>/` and copy into it: every `round-*.json`, `state.json`, and `champion.json` from `.superpowers/gait-search/<n>/`; `search.txt`; `proof.txt`. Write the lines of `.superpowers/experiments.log` that contain `gait-search search=<n> ` or `gait-search prove ` into `docs/superpowers/perf/gait/<n>/trials.log`. That file must hold 960 search lines and 40 proof lines; a different count stops the task.

**6. The mark.** In `src/version.js` change `export const MK = "0.7.1";` to `export const MK = "0.7.2";`.

**7. The gates.** Run `npm ci` if `node_modules` is absent, then `node scripts/gate.mjs depot-lint`, then `npm run build`, then start `npm run preview` and run `SMOKE_ONLY=start,phone node scripts/gate.mjs smoke`. Where `/usr/bin/chromium` is absent, set `CHROME_BIN` to the machine's Chromium first. Both gates must be green. Any failure stops the task.

**8. The landing.** Copy `/mnt/project-files/walker-drop/walker-drop-task-2-the-search-is-run.md` into `docs/superpowers/plans/`. Commit `docs/superpowers/perf/gait/<n>/`, the plan file, and `src/version.js` on branch `claude/project-thread-w5x9i3` with the subject `the search is run, 0.7.2`. In the phase document set T2's status to `LANDED — mark 0.7.2, search seed <n>, proof PASS` or `proof FAIL`, with the champion's falls, today's falls, both paces, and the gate counts, commit with the subject `t2 lands in the phase document — 0.7.2, the search is run`, and push the branch. `.superpowers/` stays out of both commits. `main` is not touched.

## Acceptance

- `docs/superpowers/perf/gait/<n>/` holds 20 round files, `state.json`, `champion.json`, `search.txt`, `proof.txt`, and `trials.log` with 960 and 40 lines.
- `proof.txt` ends in a `PASS` or `FAIL` line.
- depot-lint green; smoke `start,phone` green and showing mark 0.7.2.

## The report

One line of outcome with the proof's last line whole. Then: the read confirmation; the rolled search seed; the first and last round lines; the 20 rolled proof valleys; the `champion` and `shipped` lines whole; every `FELL champion` line; the count of `FELL shipped` lines; the champion's ten numbers beside today's ten; each gate's line from `.superpowers/gates.log`; the two commit hashes; every deviation as its own labeled line.
