# WALKER DROP task 4 (0.7.4): the door and the mode

Status: DISPATCHED.

This task adds the WALKER DROP button to the start screen and the mode behind it. The mode is the war's own screen under a flag: the player's side is one walker and nothing else, and the enemy is the war's enemy unchanged. The walker stands beside the old depot; the fall from the sky is task 5. The mission and its goals are task 8.

Suggested model: Sonnet. The task applies one checked patch and runs the listed gates.

## Required reading

- This file, whole.
- `CLAUDE.md`, whole.
- `/mnt/project-files/walker-drop/task-4.patch`, whole.

## The mode, plainly

- The start screen carries a new button: `▶ WALKER DROP — ONE MACHINE`. Phone and desktop both.
- It opens the war's screen with an opening card that reads WALKER DROP and one button, TAKE THE WALKER. The slow walk-through button is hidden.
- TAKE THE WALKER starts the clock and puts the player in the walker at once, through the war's own take-control door.
- The player has no men, no towers, no hulls, no draft, and no purse. The build bar and roster are already hidden while a machine is held. The RELEASE button, the manifest chip, the manifest card, and the Dispatch tab are hidden in this mode.
- The mode is lost when the walker's hull is dead. The old depot falling does not end it. The mode is won when the enemy's depot is breached, by the war's own check.
- The mode writes no save and burns no save. The war's save is untouched.
- A run of the war carries no `drop` key. The enemy at a seed is the same in both.

## What the plan check found

- The patch was built on a clean copy of commit `94a8800` with task 3's patch applied, and applies there with no offsets.
- The new test file ran alone on the patched copy: 13 PASS, 0 FAIL, at rolled seed bases 453917 and 567347.
- The war test suite at landing: 1750 from task 3, plus 13. The count is 1763 PASS, 0 FAIL.
- depot-lint: PASS on the patched copy.
- Smoke `start,phone,drop` on the patched copy's build: 13 PASS, 0 FAIL, mark 0.7.4.
- The walker was seen held on a phone screen (390 wide) and a desktop screen (1440 wide), sticks and weapon buttons up, no page errors.
- The patch touches neither `core.js` nor `renderer.js`. The golden gate is not run.
- Known and left for later tasks: the enemy still marches on the old depot, and the war's scrap count still ticks unseen. Tasks 8 and 9 own both.

## Steps

**1. Assert the base.** Run `git log -1 --format=%s`. It must print `t3 lands in the phase document — 0.7.3, the new walking`. Run `git status --short`. Nothing may show outside `.superpowers/`. Run `sha256sum /mnt/project-files/walker-drop/task-4.patch`. It must print `8fd2f0d88d005afec0e93fbdc4e946661031d6ec8b570ad658ebf8f0623a71ed`. If any differs, stop.

**2. The patch.** Run `git apply --check /mnt/project-files/walker-drop/task-4.patch`, then `git apply /mnt/project-files/walker-drop/task-4.patch`. If the check prints anything, stop. Do not edit by hand.

**3. The mark.** In `src/version.js` change `export const MK = "0.7.3";` to `export const MK = "0.7.4";`.

**4. The gates.** Run `npm ci` if `node_modules` is absent. Run `node scripts/gate.mjs depot-test`. It must end `depot-test PASS` with 1763 PASS and 0 FAIL in its line of `.superpowers/gates.log`. Run `node scripts/gate.mjs depot-lint`. Then `npm run build`, then start `npm run preview` and run `SMOKE_ONLY=start,phone,drop node scripts/gate.mjs smoke`, then stop the preview. Where `/usr/bin/chromium` is absent, set `CHROME_BIN=/opt/pw-browsers/chromium-1243/real/chrome-linux64/chrome` first. Smoke must show 13 PASS and 0 FAIL. Any failure, or a different count, stops the task with the tree left as it is.

**5. The landing.** Copy this file into `docs/superpowers/plans/`. Commit the nine files the patch touches, `src/version.js`, and the plan file on branch `claude/project-thread-w5x9i3` with the subject `the door and the mode, 0.7.4`. In `docs/superpowers/plans/2026-11-29-coldsnap-walker-drop-phase.md` change T4's last cell from `PLANNED` to `LANDED — mark 0.7.4. Gates: depot-test 1763 PASS / 0 FAIL, depot-lint PASS, smoke start,phone,drop 13 PASS / 0 FAIL.` Commit with the subject `t4 lands in the phase document — 0.7.4, the door and the mode`. Push the branch with `git push -u origin claude/project-thread-w5x9i3`. `.superpowers/` stays out of both commits. `main` is not touched. Both commit messages end with these two lines:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Ax3WapejUuTgh5YjxQP12h
```

## Acceptance

- depot-test: 1763 PASS, 0 FAIL, the thirteen lines of `[0.7.4: walker drop — the door and the mode]` among them.
- depot-lint green. Smoke `start,phone,drop`: 13 PASS, 0 FAIL, mark 0.7.4.
- The branch is pushed with two new commits.

## The report

One line of outcome. Then: the read confirmation; the thirteen lines of the new test whole, with the seed base it printed; each gate's line from `.superpowers/gates.log`; the two commit hashes; every deviation as its own labeled line.
