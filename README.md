# C9 SKY CLUTCH — 60-Second Aim Rush

Event minigame entry for the **Cloud9 × JetBrains "Sky's the Limit" Hackathon 2026**
(Category 3: Event Mini Game). Built for fans to play at a Cloud9 or JetBrains
booth: simple controls, quick 60-second rounds, and a score that makes people
want to play again.

- **Play it now:** https://bangfadli121-arch.github.io/c9-sky-clutch/
- **Demo video (77s):** https://youtu.be/DZv56DpN_So
- **Devpost entry:** https://devpost.com/software/c9-sky-clutch

![Title screen](shots/01-title.png)
![Gameplay](shots/02-gameplay.png)
![Game over](shots/03-gameover.png)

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
- Idle on the title screen and attract mode drifts demo clouds across the
  sky, so an unattended booth screen still draws eyes.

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
| `tests/balance.mjs` | Autoplay balance simulation |
| `shots/` | Playtest screenshots (title, gameplay, game over, mobile) |
| `.idea/` | IntelliJ IDEA project files (JetBrains evidence) |
| `AI_SHOWCASE.md` | JetBrains workflow story (bonus prize) |
| `STATUS.md` | Build log and verification record |

All artwork is original (canvas-drawn clouds, skyline, sun) and all audio is
procedural WebAudio — no third-party assets, no Riot/VALORANT IP.

## Built with JetBrains tools

- **IntelliJ IDEA Community Edition 2025.3** (free) — the project was opened,
  developed and verified in IDEA; the committed `.idea/` folder is the IntelliJ IDEA
  project configuration for this codebase, verified by running IDEA's
  headless inspection against it.
- **Headless code inspection** — `bin/inspect.sh` was run over the game
  sources (exit 0, 0 errors). Findings were triaged one by one: three real
  issues (an unused parameter, a number→string type mismatch, a README table
  format) were fixed, and the remaining suggestions were intentional style
  choices (ES5 `var` for maximum booth-browser compatibility, the documented
  `window.__skyclutch` playtest hook). Full story in `AI_SHOWCASE.md`.
- Game code is plain HTML/CSS/JS so it runs anywhere, including offline on a
  booth screen with no install.

## Hackathon submission checklist

- [x] Working minigame, tested headless (16/16 playtest checks, 0 JS errors)
- [x] Public repo with open-source license (MIT)
- [x] Demo video (77s, under the 3-minute limit), public on YouTube
- [x] Devpost submission published (Category 3: Event Mini Game)
- [x] JetBrains tool used and evidenced (IntelliJ IDEA 2025.3, `.idea/`,
  headless inspection)

## Test

```bash
node tests/playtest.mjs   # needs Playwright Chromium; 16 checks
```

## License

MIT — see `LICENSE`.
