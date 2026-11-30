# WALKER DROP task 3 (0.7.3): the new walking

Status: DISPATCHED. The trade is made: the champion's ten numbers go into the engine. Fewer than half the falls, for a march 1.7 percent slower.

This task puts the ten numbers of the gait search's champion (search seed 785446647) into the walker as it is built. Every walker in the game walks on them from this mark: the player's, the enemy's, the war's, the walker drop's. No other code changes.

Suggested model: Sonnet. The task applies one checked patch and runs the listed gates.

## Required reading

- This file, whole.
- `CLAUDE.md`, whole.
- `/mnt/project-files/walker-drop/task-3.patch`, whole.

## What the plan check found

- The patch was built on a clean copy of commit `94a8800` and applies there with no offsets.
- A walker built from the patched engine reads all ten champion numbers exactly, checked number by number against `docs/superpowers/perf/gait/785446647/champion.json`.
- `k.tSS` is one of the ten and the champion left it where the engine already builds it, so no line sets it.
- The war test suite ran once on the patched copy before the new test file was hooked in: 1738 PASS, 0 FAIL. The new file adds 12 checks. The count at landing is 1750 PASS, 0 FAIL.
- The golden, predicate, scenario, combat, and accuracy gates build no walker. They are not run.

## What changes

- `src/engine/mech.js`: `kCapture` 1.3 becomes 1.2911296885309729. `kDCM` 2 becomes 1. `raibert` 1.3 becomes 0.65. The march cap `_govCap` 0.62 becomes 0.31. `yawSS` 1.0 becomes 0.9537783158985098. `yawSSd` 1.0 becomes 0.827736057057352. `turnDS` 0.35 becomes 0.3458790542251583. `windCap` 0.25 becomes 0.19563259585511789. `yawLatch` 0.12 becomes 0.07537040787291285.
- `scripts/tests/58-the-new-walking.mjs`: new. It builds a walker and checks each of the ten numbers against the champion's record.
- `scripts/depot-test.mjs`: one line hooking the new file in after file 57.

## Steps

**1. Assert the base.** Run `git log -1 --format=%s`. It must print `t2 lands in the phase document — 0.7.2, the search is run`. Run `git status --short`. Nothing may show outside `.superpowers/`. Run `sha256sum /mnt/project-files/walker-drop/task-3.patch`. It must print `83d6ba822c07e19cfa3036c1bd12611e30bd03415687d7f54855a9ca713dc108`. If any differs, stop.

**2. The patch.** Run `git apply --check /mnt/project-files/walker-drop/task-3.patch`, then `git apply /mnt/project-files/walker-drop/task-3.patch`. If the check prints anything, stop. Do not edit by hand.

**3. The mark.** In `src/version.js` change `export const MK = "0.7.2";` to `export const MK = "0.7.3";`.

**4. The gates.** Run `npm ci` if `node_modules` is absent. Run `node scripts/gate.mjs depot-test`. It must end `depot-test PASS` with 1750 PASS and 0 FAIL in its line of `.superpowers/gates.log`. Run `node scripts/gate.mjs depot-lint`. Then `npm run build`, then start `npm run preview` and run `SMOKE_ONLY=start,phone node scripts/gate.mjs smoke`, then stop the preview. Where `/usr/bin/chromium` is absent, set `CHROME_BIN=/opt/pw-browsers/chromium-1243/real/chrome-linux64/chrome` first. All three gates must be green. Any failure, or a different count, stops the task with the tree left as it is.

**5. The landing.** Copy this file into `docs/superpowers/plans/`. Commit `src/engine/mech.js`, `scripts/tests/58-the-new-walking.mjs`, `scripts/depot-test.mjs`, `src/version.js`, and the plan file on branch `claude/project-thread-w5x9i3` with the subject `the new walking, 0.7.3`. In `docs/superpowers/plans/2026-11-29-coldsnap-walker-drop-phase.md` change T3's last cell from `PLANNED` to `LANDED — mark 0.7.3, the champion of search seed 785446647 in the engine. Gates: depot-test 1750 PASS / 0 FAIL, depot-lint PASS, smoke start,phone <the counts>.` and in T3's third cell delete the words `, if the proof held`. Commit with the subject `t3 lands in the phase document — 0.7.3, the new walking`. Push the branch with `git push -u origin claude/project-thread-w5x9i3`. `.superpowers/` stays out of both commits. `main` is not touched. Both commit messages end with these two lines:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Ax3WapejUuTgh5YjxQP12h
```

## Acceptance

- depot-test: 1750 PASS, 0 FAIL, the twelve lines of `[0.7.3: walker drop — the new walking]` among them.
- depot-lint green. Smoke `start,phone` green and showing mark 0.7.3.
- The branch is pushed with two new commits.

## The report

One line of outcome. Then: the read confirmation; the twelve lines of the new test whole; each gate's line from `.superpowers/gates.log`; the fixture seed bases the suite printed are in the gate output and need not be listed one by one, state the count of them; the two commit hashes; every deviation as its own labeled line.
