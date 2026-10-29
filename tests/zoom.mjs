// Verifies the layout looks the same at any browser zoom: emulates zoom z by using a (1440/z)-wide viewport
// with deviceScaleFactor z, then compares every measured element (in physical pixels) with the 100% baseline.
// Usage: node tests/zoom.mjs   (server on :3100, Edge/Chrome)
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL || "http://localhost:3100";
const EXE = process.env.CHROME_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const ZOOMS = (process.env.ZOOMS || "1.25,1.1,1,0.9,0.8,0.67,0.5").split(",").map(Number);
const PAGES = ["/", "/shop", "/packages", "/product/pnl-550m", "/builder", "/faq"];
const TOL = 0.015; // 1.5% of baseline width (scrollbar width is the only fixed-pixel difference)

const measure = (page) => page.evaluate(() => {
  const sel = ["header", "header a", "h1", "h2", "main section", ".card", "article", "footer", "footer h2", ".btn-primary", ".btn-accent"];
  const out = [];
  for (const s of sel) [...document.querySelectorAll(s)].slice(0, 12).forEach((e, i) => {
    const r = e.getBoundingClientRect();
    out.push([`${s}#${i}`, r.left, r.top + window.scrollY, r.width, r.height]);
  });
  return { els: out, total: document.documentElement.scrollHeight, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
});

const browser = await chromium.launch({ executablePath: EXE });
let bad = 0;
for (const path of PAGES) {
  const results = {};
  for (const z of ZOOMS) {
    const ctx = await browser.newContext({ viewport: { width: Math.round(1440 / z), height: Math.round(900 / z) }, deviceScaleFactor: z });
    const p = await ctx.newPage();
    await p.goto(BASE + path);
    await p.waitForTimeout(2200);
    // Scroll through the page so every scroll-triggered reveal has finished before measuring.
    const total = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += 300) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(60); }
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(1600);
    results[z] = await measure(p);
    await ctx.close();
  }
  const base = results[1];
  for (const z of ZOOMS) {
    if (z === 1) continue;
    const r = results[z];
    let worst = 0, worstName = "";
    const m = new Map(r.els.map((e) => [e[0], e]));
    for (const [name, l, t, w, h] of base.els) {
      const o = m.get(name);
      if (!o) { worst = 1; worstName = `${name} missing`; continue; }
      const d = Math.max(Math.abs(o[1] * z - l), Math.abs(o[3] * z - w), Math.abs(o[4] * z - h)) / 1440; // x/size drift
      const dy = Math.abs(o[2] * z - t) / Math.max(base.total, 1);
      if (Math.max(d, dy) > worst) { worst = Math.max(d, dy); worstName = name; }
    }
    const heightDrift = Math.abs(r.total * z - base.total) / base.total;
    const ok = worst <= TOL && heightDrift <= TOL && r.overflow <= 1;
    if (!ok) bad++;
    console.log(`${ok ? "PASS" : "FAIL"}  ${path.padEnd(20)} zoom ${String(Math.round(z * 100)).padStart(3)}%  viewport ${Math.round(1440 / z)}px  worst drift ${(worst * 100).toFixed(2)}% (${worstName})  page height drift ${(heightDrift * 100).toFixed(2)}%  overflow ${r.overflow}`);
  }
}
await browser.close();
console.log(bad ? `\n${bad} combinations differ` : "\nAll zoom levels render identically (within tolerance)");
process.exit(bad ? 1 : 0);
