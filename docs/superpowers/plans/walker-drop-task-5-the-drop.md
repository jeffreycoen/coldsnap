# WALKER DROP task 5 (0.7.5): the drop

Status: DISPATCHED.

This task drops the walker from the sky. At boot the walker hangs 40 meters over its mark. TAKE THE WALKER starts the clock and it falls, burns its rockets, strikes, and stands. The ground takes a dish where the feet strike. The war holds while it falls.

Suggested model: Sonnet. The task applies one checked patch and runs the listed gates.

## Required reading

- This file, whole.
- `CLAUDE.md`, whole.
- `/mnt/project-files/walker-drop/task-5.patch`, whole.

## The drop, plainly

- The mark is the spot the war parks the walker, if that spot is open, dry, not steep, and 6 meters from anything standing. If not, it is the nearest such ground in rings around it, out to 30 meters. No draw from the seeded stream.
- The fall is the leap's own law. A new engine door, `mechDrop`, sets the machine high with a full gas store and tucked legs and hands it to the leap's fall and brake. No new physics. The fall takes about 5 seconds.
- The strike is the first tick the legs carry weight. The ground is cut 1.2 meters deep and 2.9 meters wide under the feet, by the war's own blast call at zero damage.
- The landing is the tick the leap's law hands the machine back.
- The war holds while the walker falls: the bell stays a full period off, nothing musters, neither till is paid. The first bell rings 90 seconds after the landing.
- Height, clear ground, and the dish are numbers chosen here, not measured from anything: 40, 6, and 1.2.
- Winter Front and The Outbreak never enter this code: every line is behind the mode's flag.

## What the plan check found

- The patch was built on a clean copy of commit `2b1ec99` and applies there with no offsets.
- The new test file alone: 18 PASS, 0 FAIL, at rolled seed bases 456652 and 354285.
- The war test suite on the patched copy: 1781 PASS, 0 FAIL. That is 1763 plus the 18.
- depot-lint PASS. Smoke `start,phone,drop`: 13 PASS, 0 FAIL, mark 0.7.5.
- Whole falls were run once on rolled valleys to check the code stands the machine up: 8 of 8 stood through 5 seconds after landing at seed base 951960, and 12 of 12 across two dish depths at bases 471766 and 471784. Gas left at standing: 94 to 98 percent of the store. No joint torn, no hull damage.
- A first version handed the walker over as a fresh spawn and fell 8 of 8 after landing. The served version hands it over as a settled machine, as a leap does.
- The fall was seen on a phone screen (390 wide) and a desktop screen (1440 wide) at rolled seeds 374068 and 998734: plumes in the fall, the dish, the walker standing, the bell held at 1:30 until the landing. No page errors.
- `src/engine/mech.js` gains one exported function and changes no existing line. The patch touches neither `core.js` nor `renderer.js`. The golden gate is not run.

## Steps

**1. Assert the base.** Run `git log -1 --format=%s`. It must print `t4 lands in the phase document — 0.7.4, the door and the mode`. Run `git status --short`. Nothing may show outside `.superpowers/`. Run `sha256sum /mnt/project-files/walker-drop/task-5.patch`. It must print `15ea5af0fdc033b4456bfdeb10eaeb76f434c9ccac5a7cb93e0c9d24af8fa334`. If any differs, stop.

**2. The patch.** Run `git apply --check /mnt/project-files/walker-drop/task-5.patch`, then `git apply /mnt/project-files/walker-drop/task-5.patch`. If the check prints anything, stop. Do not edit by hand.

**3. The mark.** In `src/version.js` change `export const MK = "0.7.4";` to `export const MK = "0.7.5";`.

**4. The gates.** Run `npm ci` if `node_modules` is absent. Run `node scripts/gate.mjs depot-test > /tmp/depot-test-t5.txt 2>&1` so the whole output is kept. Its line in `.superpowers/gates.log` must read 1781 PASS and 0 FAIL. Run `node scripts/gate.mjs depot-lint`. Then `npm run build`, then start `npm run preview` and run `SMOKE_ONLY=start,phone,drop node scripts/gate.mjs smoke`, then stop the preview. Where `/usr/bin/chromium` is absent, set `CHROME_BIN=/opt/pw-browsers/chromium-1243/real/chrome-linux64/chrome` first. Smoke must show 13 PASS and 0 FAIL. Any failure, or a different count, stops the task with the tree left as it is. Each gate runs once.

**5. The landing.** Copy this file into `docs/superpowers/plans/`. Commit the six files the patch touches, `src/version.js`, and the plan file on branch `claude/project-thread-w5x9i3` with the subject `the drop, 0.7.5`. In `docs/superpowers/plans/2026-11-29-coldsnap-walker-drop-phase.md` change T5's last cell from `PLANNED` to `LANDED — mark 0.7.5. Gates: depot-test 1781 PASS / 0 FAIL, depot-lint PASS, smoke start,phone,drop 13 PASS / 0 FAIL.` Commit with the subject `t5 lands in the phase document — 0.7.5, the drop`. Push the branch with `git push -u origin claude/project-thread-w5x9i3`. `.superpowers/` stays out of both commits. `main` is not touched. Both commit messages end with exactly these two lines and no other credit line:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Ax3WapejUuTgh5YjxQP12h
```

## Acceptance

- depot-test: 1781 PASS, 0 FAIL, the eighteen lines of `[0.7.5: walker drop — the drop]` among them.
- depot-lint green. Smoke `start,phone,drop`: 13 PASS, 0 FAIL, mark 0.7.5.
- The branch is pushed with two new commits.

## The report

One line of outcome. Then: the read confirmation; the eighteen lines of the new test with the seed base it printed, copied from `/tmp/depot-test-t5.txt`; each gate's line from `.superpowers/gates.log`; the two commit hashes; every deviation as its own labeled line.
