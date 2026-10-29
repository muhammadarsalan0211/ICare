// Checks every image the demo data refers to. An image is either a link (https://...) or a file path inside
// data-templates/images/.
//   node scripts/check-images.mjs            -> counts, and any local file that is missing
//   node scripts/check-images.mjs --remote   -> also opens every link with a script and lists the ones that fail
//   node scripts/check-images.mjs --browser  -> loads every link in a real browser (the check that matters; needs Edge/Chrome)
import fs from "node:fs";
import path from "node:path";

const ROOT = "data-templates";
const IMG = path.join(ROOT, "images");
const IMAGE_KEYS = new Set(["images", "image", "cover", "gallery", "logo", "photo", "favicon"]);

const found = new Map(); // value -> files that use it
const walk = (v, key, file) => {
  if (typeof v === "string") { if (IMAGE_KEYS.has(key) && v.trim()) (found.get(v.trim()) || found.set(v.trim(), new Set()).get(v.trim())).add(file); return; }
  if (Array.isArray(v)) return v.forEach((x) => walk(x, key, file));
  if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, IMAGE_KEYS.has(k) ? k : key, file);
};
for (const f of fs.readdirSync(ROOT).filter((f) => f.endsWith(".json"))) walk(JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8")), "", f);

const all = [...found.keys()];
const remote = all.filter((v) => /^https?:\/\//i.test(v));
const local = all.filter((v) => !/^https?:\/\//i.test(v));
const missingLocal = local.filter((p) => !fs.existsSync(path.join(IMG, p)));

console.log(`Links (https): ${remote.length} alag-alag`);
console.log(`Local files  : ${local.length - missingLocal.length} maujood, ${missingLocal.length} baqi`);
for (const p of missingLocal) console.log(`  BAQI  ${p}   (use: ${[...found.get(p)].join(", ")})`);

let bad = missingLocal.length;
if (process.argv.includes("--remote")) {
  console.log("\nLinks khol kar dekh raha hoon...");
  for (const u of remote) {
    try {
      const r = await fetch(u, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120 Safari/537.36" }, signal: AbortSignal.timeout(25000) });
      const type = r.headers.get("content-type") || "";
      const ok = r.ok && type.startsWith("image/");
      if (!ok) bad++;
      console.log(`${ok ? "OK  " : "FAIL"} ${r.status} ${type.slice(0, 20).padEnd(20)} ${u.slice(0, 80)}${ok ? "" : `   (use: ${[...found.get(u)].join(", ")})`}`);
    } catch (e) {
      bad++;
      console.log(`FAIL --- ${String(e.message || e).slice(0, 40).padEnd(20)} ${u.slice(0, 80)}   (use: ${[...found.get(u)].join(", ")})`);
    }
  }
}
if (process.argv.includes("--browser")) {
  // Some sites answer scripts (curl/fetch) but block real browsers, so this is the check that matters.
  const { chromium } = await import("playwright-core");
  const exe = process.env.CHROME_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
  const b = await chromium.launch({ executablePath: exe });
  const p = await (await b.newContext()).newPage();
  console.log("Asli browser mein taswiren load kar ke dekh raha hoon...");
  for (const u of remote) {
    await p.setContent(`<img id=i src="${u.replace(/"/g, "&quot;")}" referrerpolicy="no-referrer">`);
    await p.waitForFunction(() => document.getElementById("i").complete, null, { timeout: 25000 }).catch(() => {});
    const w = await p.evaluate(() => document.getElementById("i").naturalWidth);
    if (!w) bad++;
    console.log(`${w ? "OK  " : "FAIL"} ${String(w).padStart(5)} ${u.slice(0, 85)}${w ? "" : `   (use: ${[...found.get(u)].join(", ")})`}`);
  }
  await b.close();
}
console.log(bad ? `\n${bad} masle hain.` : "\nSab theek hai.");
process.exit(bad ? 1 : 0);
