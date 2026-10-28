// Saves screenshots for manual review: node tests/shots.mjs <outDir>
import { chromium } from "playwright-core";
const out = process.argv[2] || ".";
const EXE = process.env.CHROME_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const b = await chromium.launch({ executablePath: EXE });
const jobs = [["home-1440", 1440, 900, "/", false], ["home-1440-full", 1440, 900, "/", true], ["home-375", 375, 800, "/", true], ["shop-1440", 1440, 900, "/shop", false], ["product-1440", 1440, 900, "/product/pnl-550m", false]];
for (const [name, w, h, path, full] of jobs) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(`${process.env.BASE_URL || "http://localhost:3100"}${path}`);
  await p.waitForTimeout(2500);
  if (full) {
    const total = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += 500) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(150); }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(600);
  }
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: full });
}
await b.close();
