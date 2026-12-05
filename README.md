# C9 SKY CLUTCH — 60-Second Aim Rush

Event minigame entry for the **Cloud9 × JetBrains "Sky's the Limit" Hackathon 2026**
(Category 3: Event Minigame). Built for fans to play at a Cloud9 or JetBrains
booth: simple controls, quick 60-second rounds, and a score that makes people
want to play again.

## How to play

- **Cloud** — click/tap to pop: **+10** × combo multiplier (up to ×5)
- **Golden cloud** (rare, fast) — **+50**
- **Storm cloud** — clicking it costs **−25** and resets your combo
- **Power-up orbs** — grab them mid-round:
  - **SLOW** — clouds drift at half speed for 5s
  - **x2** — double points for 5s
  - **SHIELD** — storm clicks are blocked for 10s
- Chain hits within 1.5s to build your combo. Round ends at 0:00 — ranks go
  from ROOKIE to CLOUD9 LEGEND. Best score is saved on the device
  (localStorage), so the booth leaderboard is just "beat the last player".

Mouse, touch, or keyboard. Press **R** to restart anytime.

## Run it

No build step, no dependencies, works offline — open `game/index.html` in any
modern browser, or serve the folder:

```bash
cd game && python3 -m http.server 8000
# open http://localhost:8000
```

## Files

| Path | What it is |
| --- | --- |
| `game/index.html` | Page, HUD, title + game-over screens |
| `game/style.css` | All styling incl. portrait-phone compact mode |
| `game/game.js` | Game logic: spawning, combo, power-ups, audio, ranks |
| `tests/playtest.mjs` | Headless Playwright playtest (16 checks) |
| `shots/` | Playtest screenshots (title, gameplay, game over, mobile) |

All artwork is original (canvas-drawn clouds, skyline, sun) and all audio is
procedural WebAudio — no third-party assets, no Riot/VALORANT IP.

## Built with JetBrains tools

- **IntelliJ IDEA Community Edition 2025.3** (free) — project development and
  headless code inspection of the game sources
  (`bin/inspect.sh`, see `STATUS.md` for the inspection result).
- Game code is plain HTML/CSS/JS so it runs anywhere, including offline on a
  booth screen with no install.

## Hackathon submission checklist

- [x] Working minigame, tested headless (16/16 playtest checks, 0 JS errors)
- [x] Public repo with open-source license (MIT) — *repo to be created on GitHub*
- [ ] Demo video (≤ 3 min) — *to be recorded from gameplay*
- [ ] Devpost registration + submission — *needs fadli/parent step (account)*

## Test

```bash
node tests/playtest.mjs   # needs Playwright Chromium; 16 checks
```

## License

MIT — see `LICENSE`.
