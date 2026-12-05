// Balance probe: autoplay one full 60s round like a decent human player.
// Clicks a random visible entity every ~250ms, 20% of clicks miss on purpose.
// Run: node tests/balance.mjs
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire('/home/hatch/.npm-global/lib/node_modules/@playwright/mcp/node_modules/playwright-core/package.json');
const { chromium } = require('playwright-core');

const DIR = path.dirname(fileURLToPath(import.meta.url));
const GAME_URL = 'file://' + path.join(DIR, '..', 'game', 'index.html');

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args: ['--no-sandbox']
});
const page = await browser.newPage({ viewport: { width: 1000, height: 600 } });
await page.goto(GAME_URL);
await page.waitForTimeout(400);
await page.click('#start-btn');
await page.waitForTimeout(200);
const box = await page.locator('#game').boundingBox();
const t0 = Date.now();
let clicks = 0;
while (Date.now() - t0 < 62000) {
  const st = await page.evaluate(() => window.__skyclutch.state);
  if (st !== 'playing') break;
  const ents = await page.evaluate(() => window.__skyclutch.entities.filter((e) => e.kind !== 'storm'));
  if (ents.length && Math.random() > 0.2) {
    // prefer gold, else random cloud/orb
    const gold = ents.filter((e) => e.kind === 'gold');
    const target = gold.length ? gold[0] : ents[Math.floor(Math.random() * ents.length)];
    await page.mouse.click(box.x + (target.x / 960) * box.width, box.y + (target.y / 540) * box.height);
  } else {
    // deliberate miss: click empty sky corner
    await page.mouse.click(box.x + 30 + Math.random() * 60, box.y + 30 + Math.random() * 40);
  }
  clicks++;
  await page.waitForTimeout(240 + Math.random() * 120);
}
await page.waitForTimeout(800);
const res = await page.evaluate(() => ({
  state: window.__skyclutch.state,
  score: document.getElementById('final-score').textContent,
  hits: document.getElementById('stat-hits').textContent,
  acc: document.getElementById('stat-acc').textContent,
  combo: document.getElementById('stat-combo').textContent,
  gold: document.getElementById('stat-gold').textContent,
  rank: document.getElementById('over-rank').textContent
}));
console.log('autoplay 60s round:', JSON.stringify(res), 'clicks=' + clicks);
await page.screenshot({ path: path.join(DIR, '..', 'shots', '05-autoplay-end.png') });
await browser.close();
