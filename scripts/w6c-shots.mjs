import { chromium } from "@playwright/test";

const widths = [
  { w: 390, h: 844, name: "390" },
  { w: 768, h: 1024, name: "768" },
  { w: 1440, h: 900, name: "1440" },
];

const browser = await chromium.launch();
for (const { w, h, name } of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto("http://localhost:3004/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500); // let entrance animations settle
  await page.screenshot({
    path: `docs/design/screenshots/w6c-home-${name}.png`,
    fullPage: true,
  });
  // hero-only shot for close inspection
  await page.screenshot({
    path: `docs/design/screenshots/w6c-hero-${name}.png`,
    clip: { x: 0, y: 0, width: w, height: Math.min(h, 900) },
  });
  await page.close();
}
await browser.close();
console.log("done");