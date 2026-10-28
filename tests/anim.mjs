// Screenshots of the motion features for manual review: node tests/anim.mjs <outDir>
import { chromium } from "playwright-core";
const out = process.argv[2] || ".";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" });
const ctx = await b.newContext({ viewport: { width: 1440, height: 800 } });
// Pretend to be a real visitor so the first-visit intro plays.
await ctx.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
const p = await ctx.newPage();
await p.goto("http://localhost:3100/");
await p.waitForTimeout(700);
await p.screenshot({ path: `${out}/a-intro.png` });
await p.waitForTimeout(2700);
await p.mouse.move(200, 300); await p.waitForTimeout(900);
await p.screenshot({ path: `${out}/a-hero-left.png` });
await p.mouse.move(1300, 650); await p.waitForTimeout(1100);
await p.screenshot({ path: `${out}/a-hero-right.png` });
await p.hover("text=System Builder"); await p.waitForTimeout(500);
await p.screenshot({ path: `${out}/a-nav.png`, clip: { x: 0, y: 0, width: 1440, height: 110 } });
const y = (sel) => p.evaluate((s) => document.querySelector(s)?.getBoundingClientRect().top + scrollY, sel);
for (const [name, text] of [["a-carousel", "Popular right now"], ["a-steps", "From first look"], ["a-perks", "Clear, checked"]]) {
  const top = await p.evaluate((t) => { const h = [...document.querySelectorAll("h2")].find((e) => e.getAttribute("aria-label")?.startsWith(t)); return h.getBoundingClientRect().top + scrollY; }, text);
  await p.evaluate((v) => window.scrollTo(0, v - 80), top); await p.waitForTimeout(1800);
  if (name === "a-steps") { await p.evaluate((v) => window.scrollTo(0, v + 140), top); await p.waitForTimeout(1500); }
  await p.screenshot({ path: `${out}/${name}.png` });
}
await b.close();
