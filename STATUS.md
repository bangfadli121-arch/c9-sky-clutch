# C9 SKY CLUTCH — Build Log & Verification Record

Entry for the Cloud9 × JetBrains "Sky's the Limit" Hackathon 2026,
Category 3 (Event Mini Game). Deadline: January 12, 2027, 11:00 PT.

- Devpost: https://devpost.com/software/c9-sky-clutch
- Demo video (77s): https://youtu.be/DZv56DpN_So
- Playable demo: https://bangfadli121-arch.github.io/c9-sky-clutch/

## What was built

A 60-second aim-rush arcade minigame for a Cloud9 event booth:

- Clouds (+10 × combo up to ×5), rare golden clouds (+50), storm clouds
  (−25 and combo reset)
- Power-up orbs: Slow-Mo, Double Points, Shield
- Difficulty ramps across the round; end screen shows score, accuracy,
  max combo, golden hits and a rank from ROOKIE to CLOUD9 LEGEND
- Attract mode: demo clouds drift behind the title screen while idle
- Procedural WebAudio sound, original canvas artwork, no third-party assets,
  no Riot IP, works offline with no build step

## Verification

| Check | Result |
| --- | --- |
| Headless Playwright playtest (`tests/playtest.mjs`) | 16/16 pass, 0 JS errors |
| IntelliJ IDEA 2025.3 headless inspection (`bin/inspect.sh`) | exit 0, 0 errors; 3 real findings fixed (see `AI_SHOWCASE.md`) |
| Balance simulation (`tests/balance.mjs`, 58% accuracy bot) | 1,385 pts (SUPERSTAR) — rank ladder reachable but challenging |
| Demo video | 77.36s, 1280×720, full round, score 3,480, CLOUD9 LEGEND |
| Secret scan of repo contents | clean, 0 findings |

## JetBrains tooling

IntelliJ IDEA Community Edition 2025.3 (free). Project configuration is
committed in `.idea/`. Workflow story: `AI_SHOWCASE.md`.
