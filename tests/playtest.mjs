// Headless playtest for C9 SKY CLUTCH
// Run: node tests/playtest.mjs   (from ~/workspace/cloud9-jetbrains)
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire('/home/hatch/.npm-global/lib/node_modules/@playwright/mcp/node_modules/playwright-core/package.json');
const { chromium } = require('playwright-core');

const DIR = path.dirname(fileURLToPath(import.meta.url));
const GAME_URL = 'file://' + path.join(DIR, '..', 'game', 'index.html');
const SHOTS = path.join(DIR, '..', 'shots');

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log('PASS  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? ' — ' + extra : '')); }
}

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
});
const page = await browser.newPage({ viewport: { width: 1000, height: 600 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(GAME_URL);
await page.waitForTimeout(600);

// 1. Title screen visible, game object present
check('title screen visible', await page.locator('#title-screen').isVisible());
check('__skyclutch hook present', await page.evaluate(() => !!window.__skyclutch));
check('initial state is title', (await page.evaluate(() => window.__skyclutch.state)) === 'title');
await page.screenshot({ path: path.join(SHOTS, '01-title.png') });

// 2. Start game
await page.click('#start-btn');
await page.waitForTimeout(300);
check('state playing after start', (await page.evaluate(() => window.__skyclutch.state)) === 'playing');
check('HUD visible', await page.locator('#hud').isVisible());

// 3. Spawn a cloud at center, click it -> score increases
await page.evaluate(() => window.__skyclutch.spawn('cloud'));
await page.waitForTimeout(120);
const box = await page.locator('#game').boundingBox();
const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
await page.mouse.click(cx, cy);
await page.waitForTimeout(200);
const score1 = await page.evaluate(() => window.__skyclutch.score);
const hits1 = await page.evaluate(() => window.__skyclutch.hits);
check('cloud click scores points', score1 >= 10 && hits1 === 1, 'score=' + score1 + ' hits=' + hits1);
await page.screenshot({ path: path.join(SHOTS, '02-gameplay.png') });

// 4. Golden cloud = +50 base (x combo mult)
await page.evaluate(() => window.__skyclutch.spawn('gold'));
await page.waitForTimeout(120);
await page.mouse.click(cx, cy);
await page.waitForTimeout(200);
const score2 = await page.evaluate(() => window.__skyclutch.score);
check('golden cloud gives bonus', score2 > score1, 'score ' + score1 + ' -> ' + score2);

// 5. Storm cloud penalizes
await page.evaluate(() => window.__skyclutch.spawn('storm'));
await page.waitForTimeout(120);
await page.mouse.click(cx, cy);
await page.waitForTimeout(200);
const score3 = await page.evaluate(() => window.__skyclutch.score);
check('storm cloud penalizes score', score3 < score2, 'score ' + score2 + ' -> ' + score3);

// 6. Power-up orb grants a power
await page.evaluate(() => window.__skyclutch.spawn('orb'));
await page.waitForTimeout(120);
await page.mouse.click(cx, cy);
await page.waitForTimeout(200);
const pw = await page.evaluate(() => document.getElementById('powerups').textContent);
check('orb grants power-up', pw.length > 0, 'powerups="' + pw + '"');

// 7. Timer end -> game over screen with stats
await page.evaluate(() => window.__skyclutch.setTimeLeft(0.3));
await page.waitForTimeout(1200);
check('state over after timer', (await page.evaluate(() => window.__skyclutch.state)) === 'over');
check('game-over screen visible', await page.locator('#over-screen').isVisible());
const finalScore = await page.evaluate(() => document.getElementById('final-score').textContent);
const rank = await page.evaluate(() => document.getElementById('over-rank').textContent);
check('final score shown', parseInt(finalScore, 10) === score3, 'final=' + finalScore + ' live=' + score3);
check('rank shown', rank.length > 0, 'rank=' + rank);
await page.screenshot({ path: path.join(SHOTS, '03-gameover.png') });

// 7b. Booth leaderboard: save initials, board shows, persists in localStorage
await page.fill('#initials', 'ACE');
await page.click('#save-btn');
await page.waitForTimeout(200);
const boardTxt = await page.evaluate(() => document.getElementById('over-board').textContent);
check('leaderboard shows saved initials', boardTxt.includes('ACE'), 'board="' + boardTxt + '"');
const stored = await page.evaluate(() => localStorage.getItem('skyclutch_board'));
check('leaderboard persisted locally', !!stored && stored.includes('ACE'), 'stored=' + stored);
await page.screenshot({ path: path.join(SHOTS, '10-leaderboard.png') });

// 8. Play again restarts
await page.click('#again-btn');
await page.waitForTimeout(300);
const st = await page.evaluate(() => window.__skyclutch.state);
const sc = await page.evaluate(() => window.__skyclutch.score);
check('play again restarts round', st === 'playing' && sc === 0, 'state=' + st + ' score=' + sc);

// 8b. Clutch time in final 10 seconds
await page.evaluate(() => window.__skyclutch.setTimeLeft(9));
await page.waitForTimeout(300);
check('clutch time active under 10s', await page.evaluate(() => window.__skyclutch.clutch));

// 9. Mobile viewport renders
const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await mob.goto(GAME_URL);
await mob.waitForTimeout(500);
check('mobile title visible', await mob.locator('#title-screen').isVisible());
await mob.screenshot({ path: path.join(SHOTS, '04-mobile.png') });
await mob.close();

// 10. No page errors
check('no JS errors', errors.length === 0, errors.slice(0, 3).join(' | '));

await browser.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
