import { chromium } from '@playwright/test';
const OUT = 'C:/Users/Elliot/AppData/Local/hermes/profiles/alfred/cache/scratch/w6e-shots';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const routes = [
  ['news', '/news'],
  ['article-eps', '/our-work/environment/end-plastic-soup'],
  ['article-tudor', '/news/alex-tudor-charter-night'],
];
for (const [name, route] of routes) {
  await page.goto('http://localhost:3002' + route, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/base-${name}.png`, fullPage: true });
  console.log('OK', name);
}
await browser.close();