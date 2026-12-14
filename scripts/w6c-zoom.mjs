import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3004/", { waitUntil: "networkidle" });
await page.waitForTimeout(800);

const net = page.locator("[data-creative='rotary-network']").first();
await net.scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await net.screenshot({ path: "docs/design/screenshots/w6c-zoom-network-1440.png" });

// bento community card
const bento = page.locator("[data-creative='bento-grid']").first();
await bento.scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await bento.screenshot({ path: "docs/design/screenshots/w6c-zoom-bento-1440.png" });

// membership figure
const fig = page.locator("section[aria-labelledby='join-heading'] figure").first();
await fig.scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await fig.screenshot({ path: "docs/design/screenshots/w6c-zoom-join-1440.png" });

// carousel
const car = page.locator("section[aria-labelledby='clublife-heading']").first();
await car.scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await car.screenshot({ path: "docs/design/screenshots/w6c-zoom-clublife-1440.png" });

await browser.close();
console.log("done");