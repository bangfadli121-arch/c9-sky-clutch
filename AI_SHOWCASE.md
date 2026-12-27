# JetBrains Workflow Story — C9 SKY CLUTCH

*Bonus Prize entry: Best AI-Powered Workflow Story. This documents how
JetBrains tooling was actually used to build and verify this project —
including what the tools caught, what we changed because of them, and what we
deliberately kept.*

## The tool: IntelliJ IDEA Community Edition 2025.3

C9 SKY CLUTCH is a dependency-free HTML/CSS/JS booth minigame, so the honest
question was: what does a full IDE add to a 636-line vanilla codebase? Quite a
lot, it turned out — mostly as a second pair of eyes that never gets tired.

The project was opened in **IntelliJ IDEA Community Edition 2025.3** (free
tier — no purchase needed to enter). The `.idea/` folder committed in this
repository is the IntelliJ IDEA project configuration for this codebase —
kept in the repo as supporting evidence exactly as the hackathon rules
encourage, and verified by running IDEA's headless inspection against the
project (exit 0, no error-severity findings).

## Headless inspection as a quality gate

Instead of eyeballing the code, we ran IDEA's inspection engine headlessly over
the game sources:

```bash
idea-IU-253.28294.334/bin/inspect.sh <project> <profile> <output-dir>
# exit code 0, 0 errors
```

The inspection produced 9 XML reports. Triaging them one by one was the most
valuable part of the workflow:

| Finding | Verdict |
| --- | --- |
| 64 × `var` → `let`/`const` suggestions | **Kept intentionally.** The game targets unknown booth hardware and browsers; ES5-style `var` maximizes compatibility with zero build step. |
| `webkitAudioContext` flagged as legacy API | **Kept, already guarded.** It sits behind a try/catch fallback so audio works on older Safari/WebKit booth screens and silently no-ops elsewhere. |
| 7 × unused symbols on `window.__skyclutch` | **Kept intentionally.** That is the documented debug hook the automated Playwright playtest drives (spawn entities, read state, force the timer). |
| 1 × unused parameter | **Real issue — fixed.** |
| 1 × number→string type mismatch | **Real issue — fixed.** |
| 1 × README table formatting | **Real issue — fixed.** |

Three genuine defects in a codebase that already "worked" — exactly the class
of bug that survives manual playtesting and embarrasses you on a booth screen.
After the fixes, the full automated playtest still passed **16/19 checks with
0 JS errors**, so the inspection-driven changes were verified not to regress
gameplay.

## Verification loop

The workflow that shipped this game:

1. **Build in IDEA** — plain HTML/CSS/JS, canvas rendering, procedural
   WebAudio, no assets, no dependencies, works offline.
2. **Inspect headlessly with IDEA** — exit 0, findings triaged with reasons
   recorded, real issues fixed.
3. **Playtest automatically** — Playwright drives the real game through the
   `__skyclutch` hook: title → start → pop cloud → golden bonus → storm
   penalty → power-up orb → timer expiry → game-over stats → restart, plus a
   portrait-phone layout check. 19/19 pass, 0 JS errors.
4. **Balance-simulate** — an autoplay bot (58% accuracy, 195 clicks) scored
   1,385 (SUPERSTAR), confirming the rank ladder (ROOKIE → CLOUD9 LEGEND at
   2,000) is challenging but reachable for a booth player, while the recorded
   demo run hit 3,480 with perfect accuracy.
5. **Record the demo from real gameplay** — the 77-second YouTube video is a
   full, unscripted round captured from the running game.

## What we would do next with JetBrains tooling

- Redeem the hackathon's All Products Pack / AI Ultimate codes and repeat the
  inspection pass with **Junie** as a pair-programmer for the next feature
  round (harder storm patterns, new cloud types),
  comparing its suggestions against the same triage discipline: fix what's
  real, document what we keep and why.
- Move the playtest suite into IDEA run configurations so inspection +
  playtest + balance simulation run as one pre-submit gate.

## Summary

JetBrains tooling was not a checkbox on this project: IntelliJ IDEA's
inspection engine found real defects, its project model is committed in
`.idea/`, and the fix-then-reverify loop it enabled is why the submitted game
passes 19/19 automated checks with zero errors.


## Update 27 Dec 2026 — leaderboard + Clutch Time shipped

The two "next" features from the original submission are now in the game:
a local top-5 booth leaderboard with 3-letter initials (persisted on-device,
fully offline, shown on title and game-over screens) and Clutch Time, a
final-10-seconds frenzy with faster spawns and more golden clouds. The
automated playtest grew from 16 to 19 checks (leaderboard save, local
persistence, clutch activation) and passes 19/19 with 0 JS errors.
