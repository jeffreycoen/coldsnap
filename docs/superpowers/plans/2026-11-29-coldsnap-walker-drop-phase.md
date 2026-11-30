# COLDSNAP: WALKER DROP — phase skeleton

Status: the skeleton is approved. Task 1's plan is served. Nothing is built.

One walker is dropped from the sky into a seeded valley held by the enemy army. Each mission deals its own goals from the seed. The walker walks, leaps, kicks, and fires through the town to meet them. The enemy fields its own walker. The player has no army, no depot, and no purse: the two sides are not equal, and no task closes that. The mode is a new button on the start screen beside THE OUTBREAK. Winter Front and The Outbreak are untouched.

The phase is 0.7. Tasks run 0.7.1 to 0.7.11.

## The walking comes first

The target: the walker does not fall while walking on ground that is not steep. Not steep means ground under the war's own climb limit, rise over run 0.45, about 24 degrees (`CLIMB_MAX_GRAD`, `src/depot/route.js` line 18). This covers straight walking, turning while walking, sidesteps, reversing, stopping and starting, and loose rubble. This phase's search measures the first four on gentle ground and does not reach the target.

What is known today, from the engine's own notes: a sustained turn while walking fell 3 of 3 at every setting tried; the march-in-place pivot turns at about 8.6 degrees a second with no falls in 6 of 6 (`src/engine/mech.js` lines 1393 to 1397). Walking on rubble has never been measured.

### The search

The walking is improved by a small search that breeds sets of numbers, keeps the ones that walk best, and breeds again. It was shrunk from the first skeleton: ten numbers, two courses, about 17 minutes on 4 cores.

**What is tuned.** Ten numbers the engine reads today. No new code paths. The five that shape a turn, in `mech.tune` (`mech.js` line 763): `yawSS`, `yawSSd`, `turnDS`, `windCap`, `yawLatch`. The four that place a step and catch a lean, in `mech.k` (`mech.js` lines 52 to 89): `tSS`, `kDCM`, `kCapture`, `raibert`. The speed cap `mech._govCap` (`mech.js` line 1358, 0.62 when unset). Each is held between half and double its shipped value. All can be set on a built walker from outside, so the search edits no engine file.

**The courses.** Each trial builds a real valley from a seed as the game does (`makeField`, `buildDepotTerrain`) and walks the walker on its flattest spot near the middle, rockets on as the war runs them.

1. The march: the existing walk program (`scripts/mech-experiment.mjs`, `walkProgram`) with its straights, its 45, 60, and 90 degree turns, its sidestep leg, and its reverse leg.
2. The turns: sustained turns while walking, 90, 135, and 180 degrees each way, at slow, middle, and full pace: 18 in all. A search trial walks 2 of the 18, drawn by the valley's seed. The proof walks all 18. The game's automatic switch to the pivot is off in the search, because the target is the walking turn itself.

**The score.** One number per set, higher is better, summed over every leg of every valley:

- Each fall: minus 1000.
- Each stumble the walker had to catch (`mech.telem.catches`): minus 5.
- Ground covered, in meters: plus 1 each, counted as the length of the path the walker's body travels, sampled four times a second. A set that stands still scores nothing.
- Heading error at the end of each commanded turn, in degrees: minus 0.5 each.
- Rocket push spent, as a share of the most the rockets could spend: minus up to 50.
- The highest joint load as a share of that joint's tearing load, past 0.8: minus 200 per tenth over.

These weights are design choices.

**The breeding.** 12 sets per round. Round one is the shipped numbers and 11 sets near them. The best 3 pass unchanged. The other 9 are bred: each number taken from one of two parents chosen among the best 6, then, with a chance of 3 in 10, nudged by a random step one tenth of that number's range. 20 rounds. Each set walks 4 valleys per round. Every round draws 4 new valleys, the same 4 for every set in the round. The best set of the last round is the champion. Measured at the plan check on 4 cores: one search trial 4.3 s, the whole search 1.1 core-hours, 17 minutes. A fall ends its leg, and the walker is stood up whole at the next leg's start. A leg that walks onto ground at or over the climb limit ends there with no fall counted.

**Why the same run always gives the same answer.** The engine draws no hidden numbers, so a trial is fixed by its set and its valley seed. The search draws all its own random numbers from one generator. That generator's seed is rolled fresh at startup and printed first; no seed is written into the script. Passing the printed seed back on the command line repeats the whole search to the bit. Trials run on several processor cores and are gathered by their index, so the order they finish in changes nothing. Every trial appends one line to `.superpowers/experiments.log` as it lands.

**The proof on fresh ground.** After the search ends, 20 new valleys are rolled that no set ever walked. The champion and the shipped numbers both walk the march and all 18 turns on all 20: 380 legs each. The new walking lands only if all of these hold:

- The champion falls fewer times than the shipped numbers.
- The champion's mean pace on the march is not under the shipped numbers' mean pace.
- The existing mech checks pass with the champion's numbers (`scripts/tests/12-the-mech.mjs`, through the depot-test gate), and the golden gate is green.

The report lists every fall that remains by valley seed, leg, and second.

**What the smaller search does not do.** It does not prove no falls; the target of no falls on ground that is not steep stays the target and is not met by this phase. It walks no rubble, no slope near the climb limit, and no thumb's changing stick. Eighteen other numbers the walker reads stay at their shipped values. In the mode, a hard turn of the stick still goes through the march-in-place pivot, as the war does today.

**What moves when it lands.** The champion's numbers replace the shipped ones in `src/engine/mech.js`. Every walker in coldsnap walks on them: the war's, the enemy's, the mech range's. The Yard and combo-engine hold their own copies and do not change.

## The missions

**The mission seed** makes the valley, the drop point, the goals, and the enemy's strength. `?seed=` replays one.

**The drop.** The walker starts high over a drop point on the valley's edge: ground that is not steep, clear of buildings and water, with a walkable way to every goal. It falls, brakes on its rockets by the leap's own landing law, lands, and the ground takes a crater. The war holds still until it stands.

**The goals.** Each mission deals one main goal and up to two side goals, drawn by the seed from the kinds this valley can carry:

| Goal | Met when | Offered when |
|---|---|---|
| BREACH THE DEPOT | The enemy depot is breached by the war's own breach law | Always |
| BRING DOWN the chapel, the inn, the hangar, or the warehouse | That building's stones have fallen below half its built height | The valley has that building |
| KILL THE WALKER | The enemy walker's leg joint is torn through | Always; the enemy walker stands at its depot from the first second |
| SILENCE THE GUNS | A named count of enemy towers is destroyed | The enemy holds that many towers |
| BREAK THE COLUMN | A named count of enemy hulls is destroyed | The enemy holds that many hulls |
| HOLD THE TOWN | The walker stands inside the town's ground for a named time, alive | The valley has its town |

A goal is dealt only if its target exists and a walkable way reaches it. The mission card names the goals in plain words before the drop. The mission is won when the main goal is met. Side goals are counted on the end card. The mission is lost when a leg joint tears through, or when the walker is down and its gas cannot raise it.

**The enemy.** The war's own enemy: its army, its commander, its bell, its buying, its towers, its mines, by the code that runs Winter Front. Its strength at the drop is set by the mission number. Its walker is the same machine on the same numbers, driven by the war's own walker driver (`mechGoal`, `src/depot/drivers.js` line 488). Outside KILL THE WALKER missions, the enemy buys its walker by its existing rule (`src/depot/bell.js` line 142).

**The chain.** Missions run in a numbered chain. Each win opens the next mission with a new seed and a stronger enemy. The walker is repaired between missions. The chain's place saves between missions under its own key; no existing save changes.

**The hands.** Phone: the left stick walks, camera-relative, sideways is a sidestep; the right stick turns the walker and aims its gun; buttons FIRE, MISSILES, LEAP, KICK; LEAP is the war's dragged mark and confirm (`src/depot/mechleap.js`). Desktop: W A S D, the mouse to aim and fire, right button missiles, space for the leap, F to kick, Q and E to turn the camera. These are the war's own walker controls (`feedMechCommands`, `src/depot/DepotGame.jsx` line 857), with no squad or build controls on the screen.

**The readout.** A drawing of the machine with each joint colored by its wear, the gas gauge, and the rockets' burn. Every number is read from the engine.

**The end card.** Goals met and missed, buildings brought down, kills, falls, each joint's wear, and the mission seed. WATCH AGAIN replays the mission from its seed and its recorded inputs on the same device. A replay link carries the seed and the inputs; the page checks the final state number at the end and says plainly if this device's replay differed. The engine's sines and cosines come from the browser, so a replay is promised only on the device that made it.

## Tasks

| Task | Mark | What lands | Suggested model | Status |
|---|---|---|---|---|
| T1 | 0.7.1 | The courses and the search: the two courses, the score, the breeding, the fresh-ground proof, as a measuring script. No game change. | Sonnet: the script is written and checked in the task plan; the task copies it in | LANDED — mark 0.7.1; depot-lint 0 PASS / 0 FAIL (green), smoke start,phone 9 PASS / 0 FAIL |
| T2 | 0.7.2 | The search is run and its champion proven on fresh valleys. The report. No game change. | Sonnet: runs the script and reports | LANDED — mark 0.7.2, search seed 785446647, proof FAIL. Champion fell 65 times, today's numbers 142, on the same 20 valleys. Champion march pace 0.6846 m/s, today's 0.6965 m/s. Nothing enters the engine. Gates: depot-lint PASS, smoke start,phone 9 PASS / 0 FAIL. |
| T3 | 0.7.3 | The new walking: the champion's ten numbers into the engine. | Sonnet: numbers copied from the report | LANDED — mark 0.7.3, the champion of search seed 785446647 in the engine. Gates: depot-test 1750 PASS / 0 FAIL, depot-lint PASS, smoke start,phone 9 PASS / 0 FAIL. |
| T4 | 0.7.4 | The door and the mode: the start-screen button, the war booting with the player's side as one walker and nothing else, the enemy as the war fields it. | Sonnet | LANDED — mark 0.7.4. Gates: depot-test 1763 PASS / 0 FAIL, depot-lint PASS, smoke start,phone,drop 13 PASS / 0 FAIL. |
| T5 | 0.7.5 | The drop: the fall, the braking, the landing, the crater, the held war. | Sonnet | LANDED — mark 0.7.5. Gates: depot-test 1781 PASS / 0 FAIL, depot-lint PASS, smoke start,phone,drop 13 PASS / 0 FAIL. |
| T6 | 0.7.6 | The hands: the walker's sticks and buttons on phone and desktop, with the squad and build controls gone from this mode. | Sonnet | LANDED — mark 0.7.6. Gates: depot-lint PASS, smoke start,phone,drop 18 PASS / 0 FAIL. |
| T7 | 0.7.7 | The readout: the joint drawing, the gas gauge, the rockets' burn, phone and desktop. | Sonnet | LANDED — mark 0.7.6. Gates: depot-lint PASS, smoke start,phone,drop 18 PASS / 0 FAIL. |
| T8 | 0.7.8 | The mission maker: the goals from the seed, the mission card, the win and the loss. | Fable: six goal kinds each need a target check and a way check on any seed | PLANNED |
| T9 | 0.7.9 | The enemy walker: standing at the depot on its missions, bought by the enemy's rule on the others. | Sonnet | LANDED — mark 0.7.6. Gates: depot-lint PASS, smoke start,phone,drop 18 PASS / 0 FAIL. |
| T10 | 0.7.10 | The chain, the end card, WATCH AGAIN, and the replay link. | Sonnet | LANDED — mark 0.7.6. Gates: depot-lint PASS, smoke start,phone,drop 18 PASS / 0 FAIL. |
| T11 | 0.7.11 | The closeout: the README's claims and pictures checked against the shipped mode. | Sonnet | LANDED — mark 0.7.6. Gates: depot-lint PASS, smoke start,phone,drop 18 PASS / 0 FAIL. |

Each task's full plan is its own file, written and served alone, with its reading list, its steps, and its code, after this skeleton is approved. T1 is first.

## What this phase does not do

- It does not change how the walker steps, only ten of the numbers it steps by. A change to the stepping is a new plan.
- It does not end the falls. It lands a walk that falls less than today's, if the search finds one.
- It does not promise replays across different devices.
- It does not touch Winter Front's or The Outbreak's rules, saves, or screens.
- It does not give the player an army, a depot, or a purse.

## Gaps

- The shipped numbers fall often on these courses: 9 falls in 19 legs on one rolled valley at the plan check (913857921), and a fall on the plain march on another (641201361). The target is far from today's walking.
- Whether ten numbers can cut the falls on walking turns is not known. The search answers it. Rubble and slopes are not measured at all.
- Every weight in the score, the breeding sizes, the 20 fresh valleys, the half-height rule for a building brought down, and the goal counts are design choices, not measured values.
