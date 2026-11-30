# WALKER DROP task 6 (0.7.6): the hands

Status: DISPATCHED.

This task fits the walker's controls to the mode, on phone and desktop. The controls are the war's own. Winter Front and The Outbreak keep theirs exactly: every change here is behind the mode's flag.

Suggested model: Sonnet. The task applies one checked patch and runs the listed gates.

## Required reading

- This file, whole.
- `CLAUDE.md`, whole.
- `/mnt/project-files/walker-drop/task-6.patch`, whole.

## The hands, plainly

Phone, 390 wide:

- FIRE moves to the bottom right corner, where RELEASE stood in the war. It no longer sits under the right aim arrow.
- LEAP, BRG, MSL, and KICK stand in one column beside the range slider, above the right stick. They no longer sit over the right stick.
- PUNT reads KICK.
- The two aim arrows sit 8 points lower, clear of the left stick.
- The chip over the top bar is gone on a phone. It sat over the enemy count.

Desktop:

- SPACE is the leap: press, drag the mark, press again. F is the kick. The right mouse button looses the missiles. The war's own keys stay: W A S D, the mouse to aim, the left button to fire, V, B, C, T, L, Q, E.
- A key card stands at the bottom left while the walker is held. It names the nine controls.
- The chip reads WALKER.

Both:

- The purse and SPARE OURS are gone from the top bar. The mode has no purse and no squads.

New file: `src/depot/DropHands.jsx` holds the phone positions, the two extra keys, and the key card. `DepotGame.jsx` takes the hookup lines.

## What the plan check found

- The patch was built on a clean copy of commit `0db1d4e` and applies there with no offsets.
- depot-lint PASS on the patched copy.
- Smoke `start,phone,drop` on the patched copy's build: 18 PASS, 0 FAIL, mark 0.7.6. Five of those are new: the desktop key card and chip; on a phone, all ten walker controls present, all on screen, no two overlapping, KICK read and no key card.
- The first run of the overlap check failed on the left stick and the left aim arrow, 2 points. The arrows were lowered and it passes.
- Both screens were seen at rolled valleys.
- No war test reads the screen file. The war test suite is not run. Neither `core.js` nor `renderer.js` is touched. The golden gate is not run.

## Steps

**1. Assert the base.** Run `git log -1 --format=%s`. It must print `t5 lands in the phase document — 0.7.5, the drop`. Run `git status --short`. Nothing may show outside `.superpowers/`. Run `sha256sum /mnt/project-files/walker-drop/task-6.patch`. It must print `fe9b55e3f7d7b93b44dc65e3da442bb8c9010a55ff15c09fe445a7240247b1ff`. If any differs, stop.

**2. The patch.** Run `git apply --check /mnt/project-files/walker-drop/task-6.patch`, then `git apply /mnt/project-files/walker-drop/task-6.patch`. If the check prints anything, stop. Do not edit by hand.

**3. The mark.** In `src/version.js` change `export const MK = "0.7.5";` to `export const MK = "0.7.6";`.

**4. The gates.** Run `npm ci` if `node_modules` is absent. Run `node scripts/gate.mjs depot-lint`. Then `npm run build`. Start the preview on its own port with `npx vite preview --port 4174 --strictPort`, then run `SMOKE_URL=http://localhost:4174/coldsnap/ SMOKE_ONLY=start,phone,drop node scripts/gate.mjs smoke`, then stop that preview by its own process id. Do not kill other previews. Where `/usr/bin/chromium` is absent, set `CHROME_BIN=/opt/pw-browsers/chromium-1243/real/chrome-linux64/chrome` first. Smoke must show 18 PASS and 0 FAIL. Any failure, or a different count, stops the task with the tree left as it is. Each gate runs once.

**5. The landing.** Copy this file into `docs/superpowers/plans/`. Commit the three files the patch touches, `src/version.js`, and the plan file on branch `claude/project-thread-w5x9i3` with the subject `the hands, 0.7.6`. In `docs/superpowers/plans/2026-11-29-coldsnap-walker-drop-phase.md` change T6's last cell from `PLANNED` to `LANDED — mark 0.7.6. Gates: depot-lint PASS, smoke start,phone,drop 18 PASS / 0 FAIL.` Commit with the subject `t6 lands in the phase document — 0.7.6, the hands`. Push the branch with `git push -u origin claude/project-thread-w5x9i3`. `.superpowers/` stays out of both commits. `main` is not touched. Both commit messages end with exactly these two lines and no other credit line:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Ax3WapejUuTgh5YjxQP12h
```

## Acceptance

- depot-lint green. Smoke `start,phone,drop`: 18 PASS, 0 FAIL, mark 0.7.6.
- The branch is pushed with two new commits.

## The report

One line of outcome. Then: the read confirmation; the smoke lines that begin `drop:` whole; each gate's line from `.superpowers/gates.log`; the two commit hashes; every deviation as its own labeled line. The smoke gate uses the fixed valley the smoke script already names; no seed is rolled in this task.
