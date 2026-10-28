// End-to-end checks against a running server (default http://localhost:3100).
// Usage: node tests/e2e.mjs   (needs Edge/Chrome; set CHROME_PATH to override)
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL || "http://localhost:3100";
const EXE = process.env.CHROME_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const ADMIN = { email: process.env.ADMIN_EMAIL || "admin@icare.local", pw: process.env.ADMIN_PASSWORD || "ChangeMe123!" };

let pass = 0, fail = 0;
const ok = (name, cond, extra = "") => { cond ? pass++ : fail++; console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : "  " + extra}`); };

const browser = await chromium.launch({ executablePath: EXE });
try {
  // ---- Guest checkout ----
  const guest = await browser.newContext();
  const p = await guest.newPage();
  await p.goto(`${BASE}/product/pnl-550m`);
  await p.getByRole("button", { name: "Add to cart" }).first().click();
  await p.goto(`${BASE}/cart`);
  await p.getByRole("link", { name: "Checkout" }).click();
  await p.waitForURL("**/checkout");
  await p.getByLabel("Full name").fill("Test Buyer");
  await p.getByLabel("Email").fill("buyer@example.com");
  await p.getByLabel("Phone").fill("+92 300 1234567");
  await p.getByLabel("City").fill("Lahore");
  await p.getByLabel("Address").fill("12 Test Street");
  await p.getByRole("button", { name: "Place order" }).click();
  await p.waitForURL("**/order/ORD-*", { timeout: 15000 });
  ok("guest checkout reaches order page", /\/order\/ORD-/.test(p.url()));
  ok("order page shows thanks", await p.getByText("Order received").isVisible());
  const orderUrl = p.url();
  const orderPath = new URL(orderUrl).pathname;
  const anon = await browser.newContext();
  const r1 = await anon.request.get(`${BASE}${orderPath}`);
  ok("order hidden without email (404)", r1.status() === 404, String(r1.status()));
  const r2 = await anon.request.get(`${BASE}${orderPath}?e=buyer@example.com`);
  ok("order visible with matching email", r2.status() === 200, String(r2.status()));

  // ---- Quote request ----
  await p.goto(`${BASE}/product/pkg-5k`);
  await p.getByRole("button", { name: "Add to quote" }).first().click();
  await p.goto(`${BASE}/quote/new`);
  await p.getByLabel("Full name").fill("Quote Customer");
  await p.getByLabel("Email").fill("qc@example.com");
  await p.getByLabel("Phone").fill("+92 321 7654321");
  await p.getByLabel("Project details").fill("Home rooftop in Karachi, about 40k bill per month.");
  await p.getByRole("button", { name: "Submit request" }).click();
  await p.waitForURL("**/quote/QUO-*", { timeout: 15000 });
  const quotePath = new URL(p.url()).pathname;
  ok("quote request created", /QUO-/.test(quotePath));
  ok("quote shows requested state", await p.getByText("preparing your quotation").isVisible());
  const pdf0 = await guest.request.get(`${BASE}${quotePath}/pdf?e=qc@example.com`);
  ok("PDF blocked before pricing", pdf0.status() === 404, String(pdf0.status()));

  // ---- Admin issues quotation ----
  const admin = await browser.newContext();
  const a = await admin.newPage();
  await a.goto(`${BASE}/login`);
  await a.getByLabel("Email").fill(ADMIN.email);
  await a.getByLabel("Password").fill(ADMIN.pw);
  await a.getByRole("button", { name: "Sign in" }).click();
  await a.waitForURL("**/account");
  ok("admin login works", true);
  const bad = await anon.request.get(`${BASE}/admin`, { maxRedirects: 0 });
  ok("admin redirects anonymous users", [302, 303, 307, 308].includes(bad.status()), String(bad.status()));
  await a.goto(`${BASE}/admin/quotes${quotePath.replace("/quote", "")}`);
  await a.getByLabel("Unit price").first().fill("950000");
  await a.getByRole("button", { name: "Issue quotation" }).click();
  await a.getByText("Saved.").waitFor();
  ok("quotation issued", true);

  // ---- Customer views PDF and accepts ----
  await p.goto(`${BASE}${quotePath}?e=qc@example.com`);
  ok("customer sees issued quotation total", await p.getByText("Accept quotation").isVisible());
  const pdf = await guest.request.get(`${BASE}${quotePath}/pdf?e=qc@example.com`);
  const body = await pdf.body();
  ok("PDF downloads", pdf.status() === 200 && body.subarray(0, 4).toString() === "%PDF", String(pdf.status()));
  await p.getByRole("button", { name: "Accept quotation" }).click();
  await p.getByText("Accepted", { exact: false }).first().waitFor();
  ok("customer accepted quotation", true);

  // ---- Admin converts ----
  await a.goto(`${BASE}/admin/quotes${quotePath.replace("/quote", "")}`);
  await a.getByRole("button", { name: "Convert to order" }).click();
  await a.getByText(/Created order ORD-/).waitFor();
  ok("quotation converted to order", true);

  // ---- Navbar and packages ----
  const h = await guest.newPage();
  await h.goto(`${BASE}/`);
  ok("no free-delivery banner anywhere on home", (await h.getByText(/free delivery/i).count()) === 0);
  ok("bulk quote button visible in navbar", await h.getByRole("link", { name: /bulk quote/i }).isVisible());
  const shopHtml = await (await guest.request.get(`${BASE}/shop`)).text();
  ok("shop excludes packages", !shopHtml.includes("5kW Residential Hybrid Solar Package"));
  const pkgHtml = await (await guest.request.get(`${BASE}/packages`)).text();
  ok("/packages lists packages", pkgHtml.includes("5kW Residential Hybrid Solar Package"));
  const redir = await guest.request.get(`${BASE}/shop?category=solar-packages`, { maxRedirects: 0 });
  ok("old packages category redirects to /packages", [302, 307, 308].includes(redir.status()), String(redir.status()));
  const pol = await (await guest.request.get(`${BASE}/policies/shipping`)).text();
  ok("shipping policy has no free-shipping claim", !/ship free|free shipping|free delivery/i.test(pol));

  // ---- Responsive: no horizontal overflow ----
  const pages = ["/", "/shop", "/product/pnl-550m", "/builder", "/quote/new", "/faq", "/compare", "/login"];
  for (const w of [320, 375, 768, 1024, 1280, 1440, 2560]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const pg = await ctx.newPage();
    const bad = [];
    for (const path of pages) {
      await pg.goto(`${BASE}${path}`);
      const over = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 1) bad.push(`${path}(+${over})`);
    }
    ok(`no horizontal overflow at ${w}px`, bad.length === 0, bad.join(", "));
    await ctx.close();
  }
} catch (e) {
  fail++; console.log("FAIL  unexpected error:", e.message);
} finally {
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
