import { chromium } from '@playwright/test';
const OUT = 'C:/Users/Elliot/AppData/Local/hermes/profiles/alfred/cache/scratch/w6e-shots';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const routes = [
  ['news', '/news'],
  ['article-eps', '/our-work/environment/end-plastic-soup'],
  ['article-tudor', '/news/alex-tudor-charter-night'],
  ['article-quiz', '/news/district-quiz-champions'],
  ['article-ryla', '/our-work/youth/ryla'],
];
for (const [name, route] of routes) {
  await page.goto('http://localhost:3002' + route, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/w6e-${name}.png`, fullPage: true });
  console.log('OK', name);
}
// mobile news hub
await page.setViewportSize({ width: 390, height: 844 });
await page.goto('http://localhost:3002/news', { waitUntil: 'networkidle', timeout: 90000 });
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT}/w6e-news-390.png`, fullPage: true });
console.log('OK news-390');
await browser.close();