// Loads pages like a real first-time visitor (intro active) and fails on any hydration / console error.
// Usage: node tests/hydration.mjs   (server on :3100; best against `next dev` which reports hydration diffs)
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL || "http://localhost:3100";
const EXE = process.env.CHROME_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const PAGES = (process.env.PAGES || "/,/shop,/packages,/product/pnl-550m,/builder,/faq,/cart,/login").split(",");

const b = await chromium.launch({ executablePath: EXE });
let bad = 0;
for (const mode of ["first visit (intro on)", "repeat visit (intro skipped)"]) {
  for (const path of PAGES) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    // Look like a real browser so the first-visit intro runs.
    await ctx.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
    const p = await ctx.newPage();
    if (mode.startsWith("repeat")) await p.addInitScript(() => sessionStorage.setItem("icare_intro", "1"));
    const errors = [];
    p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
    await p.goto(BASE + path);
    await p.waitForTimeout(3200);
    const hyd = errors.filter((e) => /hydrat|did not match|didn't match/i.test(e));
    const ok = errors.length === 0;
    if (!ok) bad++;
    console.log(`${ok ? "PASS" : "FAIL"}  ${mode.padEnd(28)} ${path}${ok ? "" : `  ${hyd.length ? "HYDRATION: " : ""}${errors[0]}`}`);
    await ctx.close();
  }
}
await b.close();
process.exit(bad ? 1 : 0);
