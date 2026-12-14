/* W5H visual QA screenshot capture — docs/design/screenshots/ */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('docs/design/screenshots/w6-final');
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  { w: 390, h: 844, name: '390' },
  { w: 768, h: 1024, name: '768' },
  { w: 1024, h: 768, name: '1024' },
  { w: 1440, h: 900, name: '1440' },
  { w: 1920, h: 1080, name: '1920' },
];

const ROUTES = [
  ['home', '/'],
  ['about', '/about'],
  ['our-work', '/our-work'],
  ['news-and-events', '/news-and-events'],
  ['get-involved', '/get-involved'],
  ['project-end-plastic-soup', '/our-work/environment/end-plastic-soup'],
  ['news', '/news'],
  ['news-alex-tudor', '/news/alex-tudor-charter-night'],
  ['whats-on', '/whats-on'],
  ['join', '/get-involved/join'],
  ['charitable-trust', '/charitable-trust'],
  ['contact', '/contact'],
  ['ryla', '/our-work/youth/ryla'],
];

const browser = await chromium.launch();
const failures = [];

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  const page = await ctx.newPage();

  for (const [slug, route] of ROUTES) {
    try {
      await page.goto('http://localhost:3000' + route, { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(OUT, `${vp.name}-${slug}.png`), fullPage: true });
      console.log(`OK ${vp.name} ${slug}`);
    } catch (e) {
      failures.push(`${vp.name} ${slug}: ${e.message.split('\n')[0]}`);
      console.log(`FAIL ${vp.name} ${slug}: ${e.message.split('\n')[0]}`);
    }
  }

  // Mobile nav: open the menu at 390
  if (vp.name === '390') {
    try {
      await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
      const btn = page.locator('header button[aria-label*="menu" i], header button[aria-expanded]').first();
      await btn.click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(OUT, '390-mobile-nav.png') });
      console.log('OK 390 mobile-nav');
    } catch (e) {
      failures.push(`390 mobile-nav: ${e.message.split('\n')[0]}`);
    }
  }

  // Desktop nav: header region at 1440
  if (vp.name === '1440') {
    try {
      await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
      const header = page.locator('header').first();
      await header.screenshot({ path: path.join(OUT, '1440-desktop-nav.png') });
      console.log('OK 1440 desktop-nav');
    } catch (e) {
      failures.push(`1440 desktop-nav: ${e.message.split('\n')[0]}`);
    }
  }

  await ctx.close();
}

await browser.close();
console.log(failures.length ? `FAILURES:\n${failures.join('\n')}` : 'ALL DONE');