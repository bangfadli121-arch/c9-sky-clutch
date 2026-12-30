# Best AI-Powered Workflow Story — C9 SKY CLUTCH

*Bonus entry for the Cloud9 x JetBrains hackathon. This is an honest account
of how this game was actually built: an AI agent wrote and tested the code,
IntelliJ IDEA inspected it like a second reviewer, and every automated check
below was run against the real game — not a mock. Where a tool's advice was
rejected, the reason is recorded. Where a tool was not used, that is stated.*

## The setup

C9 SKY CLUTCH is a 60-second booth minigame (Category 3, Event Mini Game):
pop clouds for points, chain combos, dodge storm clouds, grab power-up orbs,
and climb from ROOKIE to CLOUD9 LEGEND before the clock runs out. It is
deliberately dependency-free — plain HTML/CSS/JS on canvas, procedural
WebAudio sound, zero external assets — so it runs offline on unknown booth
hardware. The whole game is about 700 lines across three files.

The workflow had four roles, and keeping them separate is the point:

1. **Direction (human).** The category, the booth constraint (offline,
   one-minute rounds, readable from a distance), and the final calls on
   scope were human decisions.
2. **Build (AI agent).** The game code, the automated playtest, the balance
   simulator, and the demo recording pipeline were written and run by an AI
   coding agent (Muse, by Meta). This was declared on the Devpost entry.
3. **Inspection (IntelliJ IDEA Community Edition 2025.3).** The free tier —
   no purchase needed to enter. The committed `.idea/` folder is the IDEA
   project configuration for this codebase, kept in the repo as evidence,
   exactly as the rules encourage.
4. **Verification (automated playtest + balance bot).** Nothing shipped on
   "it looked fine." Every change had to re-pass the full check suite.

Junie and Air were **not** used on this entry, and the Devpost form says so.
The story below is about the tools that actually did the work.

## Step 1 — Build, then inspect headlessly

Instead of eyeballing the code, we ran IDEA's inspection engine headlessly
over the game sources:

```bash
idea-IU-253.28294.334/bin/inspect.sh <project> <profile> <output-dir>
# exit code 0, 0 error-severity findings
```

It produced 9 XML reports. Triaging them one by one — instead of blindly
applying every suggestion — was the most valuable part of the workflow:

| Finding | Verdict |
| --- | --- |
| 64 x `var` -> `let`/`const` suggestions | **Kept intentionally.** Unknown booth browsers; ES5-style `var` maximizes compatibility with zero build step. |
| `webkitAudioContext` flagged as legacy API | **Kept, already guarded.** Behind a try/catch fallback so audio works on older Safari/WebKit booth screens and silently no-ops elsewhere. |
| 7 x unused symbols on `window.__skyclutch` | **Kept intentionally.** That is the documented debug hook the automated playtest drives (spawn entities, read state, force the timer). |
| 1 x unused parameter | **Real issue — fixed.** |
| 1 x number-to-string type mismatch | **Real issue — fixed.** |
| 1 x README table formatting | **Real issue — fixed.** |

Three genuine defects in a codebase that already "worked" — exactly the
class of bug that survives manual playtesting and embarrasses you on a booth
screen. After the fixes, the full automated playtest still passed **16/16
checks with 0 JS errors**, so the inspection-driven changes were verified
not to regress gameplay. That fix-then-reverify loop, with reasons recorded
for every "no", is the workflow we would repeat on any project.

## Step 2 — Playtest automatically, every time

A Playwright script drives the real game through the `__skyclutch` hook:
title -> start -> pop a cloud -> golden bonus -> storm penalty -> power-up
orb -> timer expiry -> game-over stats -> restart, plus a portrait-phone
layout check (the compact mode exists because that check caught the layout
overflowing on a phone screen, and it was fixed before submission).

## Step 3 — Balance with a bot, not a guess

An autoplay bot with 58% accuracy over 195 clicks scored 1,385 (SUPERSTAR),
confirming the rank ladder — ROOKIE up to CLOUD9 LEGEND at 2,000 — is
challenging but reachable for a booth player in one minute. The recorded
demo run hit 3,480 with perfect accuracy, which shows the ceiling without
pretending it is typical. The 77-second YouTube video is a full, unscripted
round captured from the running game.

## Step 4 — Ship the "next" features, same discipline

On 27 December the two features promised as "what's next" in the original
submission actually shipped:

- **Booth leaderboard:** local top-5 with 3-letter initials, persisted
  on-device, fully offline, shown on the title and game-over screens —
  "beat the last player" is the whole retention loop a booth needs.
- **Clutch Time:** a final-10-seconds frenzy with faster spawns and more
  golden clouds, so the end of every round peaks instead of trailing off.

The playtest grew from 16 to 19 checks (leaderboard save, local
persistence, clutch activation) and passes **19/19 with 0 JS errors**. The
upgrade was pushed to the public repo and the live demo updated the same
day; the original demo video stays valid because the core loop did not
change.

## What we would do next

- Redeem the hackathon's All Products Pack / AI Ultimate codes and repeat
  the inspection pass with **Junie** as a pair-programmer for the next
  feature round (harder storm patterns, new cloud types), applying the same
  triage discipline: fix what is real, document what we keep and why.
- Move the playtest suite into IDEA run configurations so inspection +
  playtest + balance simulation run as one pre-submit gate.

## Summary

JetBrains tooling was not a checkbox on this project, and neither was AI.
The agent built fast; IntelliJ IDEA's inspection engine caught real defects
the agent had written; a human decided which suggestions to accept; and an
automated suite proved every fix. That loop — build, inspect, triage,
re-verify — is why the submitted game passes 19/19 automated checks with
zero errors, and why we can say exactly which parts of it we trust and why.
