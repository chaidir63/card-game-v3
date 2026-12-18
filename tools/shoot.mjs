import { chromium } from '/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright-core/index.mjs';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
const policyPath = '/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt';
const args = ['--no-sandbox', '--disable-dev-shm-usage'];
if (existsSync(policyPath)) {
  args.push(`--hatch-webgl-allowed-domains-file=${policyPath}`,
    `--hatch-webgl-allowed-domains-sha256=${createHash('sha256').update(readFileSync(policyPath)).digest('hex')}`);
}
const browser = await chromium.launch({ executablePath: '/opt/meta-chromium/chrome', headless: true, args });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const shots = [
  ['1-table.jpg', '?seed=sunrise-16'],
  ['2-title.jpg', '?screen=title&seed=sunrise-16'],
  ['3-win.jpg', '?screen=win&seed=sunrise-16'],
  ['4-loss.jpg', '?screen=loss&seed=sunrise-16'],
];
for (const [name, query] of shots) {
  await page.goto(`file:///home/hatch/workspace/makefun/entries/card-game-v3/game/index.html${query}`, { waitUntil: 'load' });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `screenshots/${name}`, type: 'jpeg', quality: 82 });
  console.log('shot', name);
}
// playtest: back to table, play a card via keyboard, end turn, hint
await page.goto('file:///home/hatch/workspace/makefun/entries/card-game-v3/game/index.html?seed=sunrise-16', { waitUntil: 'load' });
await page.waitForTimeout(700);
await page.keyboard.press('1');
await page.waitForTimeout(500);
await page.keyboard.press('Enter');
await page.waitForTimeout(700);
await page.keyboard.press('h');
await page.waitForTimeout(400);
console.log('console-errors', JSON.stringify(errors));
await browser.close();
