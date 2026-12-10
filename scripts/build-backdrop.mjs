// Paints the static background scene (golden-hour sky, hazy wind farm, solar park, inverters) and saves it as
// public/images/backdrop/scene.webp. Only the turbine rotors and inverter lights are live in the browser
// (components/SiteBackdrop.jsx), so the page stays light. Re-run after changing lib/backdrop.mjs:
//   node scripts/build-backdrop.mjs [--svg]       (needs Chrome: set CHROME_PATH on macOS/Windows)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { W, H, HZ, SUN, TURBINES } from "../lib/backdrop.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const f1 = (n) => Math.round(n * 10) / 10;
const leds = [];

// ---------- helpers ----------
// seeded pseudo random so the picture is identical on every run
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// A hill silhouette: summed sines + a little jitter, closed down to the horizon base line.
const hill = (base, amp, k, ph, jitter = 0) => {
  let d = `M-20 ${base + 120} L-20 ${base}`;
  for (let x = -20; x <= W + 20; x += 8) {
    const y = base - amp * (0.5 + 0.5 * Math.sin(x * k + ph) * 0.6 + 0.5 * Math.sin(x * k * 2.3 + ph * 1.7) * 0.4) + (jitter ? (rnd() - 0.5) * jitter : 0);
    d += ` L${x} ${f1(y)}`;
  }
  return d + ` L${W + 20} ${base + 120}Z`;
};

// ---------- wind turbine (tower + nacelle; the rotor is live) ----------
const TONE = {
  far: { tower: "#a07686", edge: "#e9b290", w: 0.022 },
  mid: { tower: "#6a4a62", edge: "#f0a56a", w: 0.026 },
  near: { tower: "#2a2438", edge: "#ffb066", w: 0.03 },
};
const tower = (t) => {
  const c = TONE[t.tone], bw = t.h * c.w, tw = bw * 0.58, y0 = t.base, y1 = t.hubY;
  const lit = t.x < SUN.x ? 1 : -1; // the side facing the sun gets the warm rim
  const id = `tw${Math.round(t.x)}_${t.tone}`;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${lit > 0
    ? `<stop offset="0" stop-color="${c.tower}"/><stop offset=".62" stop-color="${c.tower}"/><stop offset="1" stop-color="${c.edge}"/>`
    : `<stop offset="0" stop-color="${c.edge}"/><stop offset=".38" stop-color="${c.tower}"/><stop offset="1" stop-color="${c.tower}"/>`}</linearGradient></defs>`
    + `<path d="M${f1(t.x - bw / 2)} ${y0}L${f1(t.x - tw / 2)} ${f1(y1)}L${f1(t.x + tw / 2)} ${f1(y1)}L${f1(t.x + bw / 2)} ${y0}Z" fill="url(#${id})"/>`
    // nacelle housing, slightly longer on the rear
    + `<rect x="${f1(t.x - t.h * 0.034)}" y="${f1(y1 - t.h * 0.017)}" width="${f1(t.h * 0.1)}" height="${f1(t.h * 0.036)}" rx="${f1(t.h * 0.012)}" fill="${c.tower}"/>`
    + `<rect x="${f1(t.x - t.h * 0.034)}" y="${f1(y1 - t.h * 0.017)}" width="${f1(t.h * 0.1)}" height="${f1(t.h * 0.009)}" rx="${f1(t.h * 0.004)}" fill="${c.edge}" opacity=".55"/>`;
};

// ---------- solar park (3D rows projected onto the picture) ----------
const F = 780, CAM = 5.2;
const P = (X, Y, Z) => [VXc + (X * F) / Z, HZ + ((CAM - Y) * F) / Z];
const VXc = 800;
const pt = (a) => `${f1(a[0])} ${f1(a[1])}`;
const ROW_Z = [], PITCH = 8.4;
for (let z = 12; z < 120; z += PITCH * (1 + (z - 12) * 0.002)) ROW_Z.push(z);
const TABLE = 12, GAP = 1.5, FACE_B = 0.7, FACE_T = 1.9, FACE_D = 1.05; // metres

const rowDefs = [], rowShadow = [], rowFace = [], rowLines = [], rowPosts = [], rowVar = [], rowEdge = [];
ROW_Z.slice().reverse().forEach((z0, idx) => {
  const z1 = z0 + FACE_D;
  const yb = P(0, FACE_B, z0)[1], yt = P(0, FACE_T, z1)[1];
  rowDefs.push(`<linearGradient id="fg${idx}" x1="0" y1="${f1(yt)}" x2="0" y2="${f1(yb)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e8a063"/><stop offset=".22" stop-color="#7d6a8a"/><stop offset=".55" stop-color="#2d4a86"/><stop offset="1" stop-color="#0e2146"/></linearGradient>`);
  // visible X range at this depth (a little beyond the frame)
  const xmax = (W / 2 + 160) * z0 / F, tables = [];
  for (let x = -Math.ceil(xmax / (TABLE + GAP)) * (TABLE + GAP) - 5; x < xmax + 5; x += TABLE + GAP) tables.push(x);
  const faces = [], shadows = [], lines = [], posts = [], vars = [], edges = [];
  for (const x of tables) {
    const x1 = x + TABLE;
    const face = `M${pt(P(x, FACE_B, z0))}L${pt(P(x1, FACE_B, z0))}L${pt(P(x1, FACE_T, z1))}L${pt(P(x, FACE_T, z1))}Z`;
    faces.push(face);
    { const o = rnd(); vars.push(`<path d="${face}" fill="${o > 0.5 ? "#ffffff" : "#050a1c"}" opacity="${f1(Math.abs(o - 0.5) * 0.22)}"/>`); }
    edges.push(`M${pt(P(x, FACE_B, z0))}L${pt(P(x1, FACE_B, z0))}`);
    // shadow cast toward the camera, on the ground in front of the table
    shadows.push(`M${pt(P(x, 0, z0 - 0.2))}L${pt(P(x1, 0, z0 - 0.2))}L${pt(P(x1, 0, z0 - 4.6))}L${pt(P(x, 0, z0 - 4.6))}Z`);
    if (z0 < 60) {
      const n = Math.round(TABLE), mid = (FACE_B + FACE_T) / 2, zm = z0 + FACE_D / 2;
      for (let k = 1; k < n; k++) { const xx = x + (TABLE * k) / n; lines.push(`M${pt(P(xx, FACE_B, z0))}L${pt(P(xx, FACE_T, z1))}`); }
      lines.push(`M${pt(P(x, mid, zm))}L${pt(P(x1, mid, zm))}`);
      if (z0 < 30) { // cell grid on the closest rows
        for (let k = 0; k < n; k++) for (let c = 1; c < 6; c++) { const xx = x + (TABLE * (k + c / 6)) / n; lines.push(`M${pt(P(xx, FACE_B, z0))}L${pt(P(xx, FACE_T, z1))}`); }
        for (let r = 1; r < 12; r++) { const t = r / 12, y = FACE_B + (FACE_T - FACE_B) * t, z = z0 + FACE_D * t; lines.push(`M${pt(P(x, y, z))}L${pt(P(x1, y, z))}`); }
      }
    }
    if (z0 < 40) for (const xx of [x + 1.2, x + TABLE / 2, x + TABLE - 1.2]) posts.push(`M${pt(P(xx, 0, z0))}L${pt(P(xx, FACE_B, z0))}`);
  }
  rowFace.push({ idx, d: faces.join(""), z0 });
  rowShadow.push(shadows.join(""));
  rowLines.push({ d: lines.join(""), z0 });
  rowPosts.push(posts.join(""));
  rowVar.push(vars.join(""));
  rowEdge.push(edges.join(""));
});

// ---------- inverters / battery (foreground and mid-ground props) ----------
// wall-style string inverter: light grey body, cooling fins, display with status lights, cable glands underneath.
const inverter = (x, y, w, { warm = 0.5 } = {}) => {
  const h = w * 1.28, r = w * 0.07, id = `inv${Math.round(x)}_${Math.round(y)}`;
  leds.push([f1(x + w * 0.32), f1(y + h * 0.43), "#46e08a", 2.6 + rnd() * 1.6], [f1(x + w * 0.45), f1(y + h * 0.43), "#ffbf3a", 3.1 + rnd() * 1.6]);
  return `<g>
  <defs>
    <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef0f3"/><stop offset=".55" stop-color="#bcc3cd"/><stop offset="1" stop-color="#7d8696"/></linearGradient>
    <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb066" stop-opacity="${warm * 0.0}"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="${warm * 0.55}"/></linearGradient>
    <linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14213d"/><stop offset="1" stop-color="#050b18"/></linearGradient>
  </defs>
  <rect x="${f1(x + w * 0.02)}" y="${f1(y + h * 0.985)}" width="${f1(w)}" height="${f1(h * 0.03)}" rx="${f1(r)}" fill="#02050f" opacity=".45"/>
  <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="url(#${id}b)"/>
  <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="url(#${id}w)"/>
  <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h * 0.045)}" rx="${f1(r)}" fill="#fff" opacity=".55"/>
  ${Array.from({ length: 9 }, (_, i) => `<rect x="${f1(x + w * (0.1 + i * 0.1))}" y="${f1(y + h * 0.62)}" width="${f1(w * 0.035)}" height="${f1(h * 0.28)}" rx="1" fill="#6f7888" opacity=".55"/>`).join("")}
  <rect x="${f1(x + w * 0.14)}" y="${f1(y + h * 0.12)}" width="${f1(w * 0.72)}" height="${f1(h * 0.28)}" rx="${f1(r * 0.7)}" fill="url(#${id}d)" stroke="#5d6676" stroke-width="${f1(w * 0.012)}"/>
  <rect x="${f1(x + w * 0.2)}" y="${f1(y + h * 0.17)}" width="${f1(w * 0.34)}" height="${f1(h * 0.035)}" rx="1" fill="#46e08a" opacity=".9"/>
  <rect x="${f1(x + w * 0.2)}" y="${f1(y + h * 0.24)}" width="${f1(w * 0.5)}" height="${f1(h * 0.025)}" rx="1" fill="#7fb4ff" opacity=".7"/>
  <rect x="${f1(x + w * 0.2)}" y="${f1(y + h * 0.3)}" width="${f1(w * 0.26)}" height="${f1(h * 0.025)}" rx="1" fill="#7fb4ff" opacity=".5"/>
  <circle cx="${f1(x + w * 0.32)}" cy="${f1(y + h * 0.43)}" r="${f1(w * 0.016)}" fill="#46e08a"/><circle cx="${f1(x + w * 0.45)}" cy="${f1(y + h * 0.43)}" r="${f1(w * 0.016)}" fill="#ffbf3a"/>
  ${[0.2, 0.42, 0.64, 0.8].map((k) => `<rect x="${f1(x + w * k)}" y="${f1(y + h)}" width="${f1(w * 0.07)}" height="${f1(h * 0.1)}" rx="${f1(w * 0.02)}" fill="#3a4152"/>`).join("")}
  ${[0.235, 0.455, 0.675].map((k) => `<path d="M${f1(x + w * k)} ${f1(y + h * 1.1)}V${f1(y + h * 1.22)}" stroke="#11151f" stroke-width="${f1(w * 0.045)}" stroke-linecap="round"/>`).join("")}
  </g>`;
};

// steel mounting frame with N inverters hung on it, standing on the ground (gy = ground line)
const rack = (x, gy, w, n, opts = {}) => {
  const h = w * 1.28, top = gy - h * 1.52, span = n * w * 1.16 + w * 0.2;
  const posts = [x - w * 0.1, x + span - w * 0.1].map((px) => `<rect x="${f1(px)}" y="${f1(top - h * 0.05)}" width="${f1(w * 0.07)}" height="${f1(gy - top + h * 0.05)}" fill="#6b7384"/><rect x="${f1(px)}" y="${f1(top - h * 0.05)}" width="${f1(w * 0.02)}" height="${f1(gy - top + h * 0.05)}" fill="#c3cad6" opacity=".7"/>`).join("");
  const bars = [top + h * 0.02, top + h * 1.12].map((by) => `<rect x="${f1(x - w * 0.12)}" y="${f1(by)}" width="${f1(span + w * 0.04)}" height="${f1(w * 0.05)}" fill="#7d8696"/>`).join("");
  return `<ellipse cx="${f1(x + span / 2)}" cy="${f1(gy + w * 0.03)}" rx="${f1(span * 0.7)}" ry="${f1(w * 0.12)}" fill="#02040b" opacity=".55"/>${posts}${bars}`
    + Array.from({ length: n }, (_, i) => inverter(x + i * w * 1.16, top + h * 0.12, w, opts)).join("");
};

// containerised inverter station with a transformer (mid-ground right)
const station = (x, y, s) => `<g>
  <rect x="${x}" y="${y}" width="${f1(110 * s)}" height="${f1(44 * s)}" rx="${f1(2 * s)}" fill="#c9ced6"/>
  <rect x="${x}" y="${y}" width="${f1(110 * s)}" height="${f1(5 * s)}" fill="#f1ede6"/>
  ${Array.from({ length: 22 }, (_, i) => `<rect x="${f1(x + (3 + i * 4.8) * s)}" y="${f1(y + 7 * s)}" width="${f1(1.4 * s)}" height="${f1(34 * s)}" fill="#8f98a8" opacity=".6"/>`).join("")}
  <rect x="${f1(x + 12 * s)}" y="${f1(y + 10 * s)}" width="${f1(26 * s)}" height="${f1(30 * s)}" fill="#59627a" opacity=".85"/>
  <rect x="${f1(x + 46 * s)}" y="${f1(y + 10 * s)}" width="${f1(26 * s)}" height="${f1(30 * s)}" fill="#59627a" opacity=".85"/>
  <rect x="${f1(x + 112 * s)}" y="${f1(y + 8 * s)}" width="${f1(34 * s)}" height="${f1(36 * s)}" rx="${f1(2 * s)}" fill="#8a929f"/>
  ${Array.from({ length: 7 }, (_, i) => `<rect x="${f1(x + (146 + i * 4) * s)}" y="${f1(y + 12 * s)}" width="${f1(2.2 * s)}" height="${f1(30 * s)}" fill="#6b7384"/>`).join("")}
  <rect x="${f1(x + 118 * s)}" y="${f1(y - 6 * s)}" width="${f1(6 * s)}" height="${f1(14 * s)}" fill="#3a4152"/><rect x="${f1(x + 130 * s)}" y="${f1(y - 6 * s)}" width="${f1(6 * s)}" height="${f1(14 * s)}" fill="#3a4152"/>
  <rect x="${x}" y="${f1(y + 44 * s)}" width="${f1(176 * s)}" height="${f1(3 * s)}" fill="#02050f" opacity=".5"/>
  </g>`;

// ---------- compose ----------
const svg = () => {
  seed = 7;
  const far = TURBINES.filter((t) => t.tone === "far"), mid = TURBINES.filter((t) => t.tone === "mid"), near = TURBINES.filter((t) => t.tone === "near");
  leds.length = 0;
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  out.push(`<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="${HZ}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#070d22"/><stop offset=".3" stop-color="#14224a"/><stop offset=".55" stop-color="#3a3a6a"/>
    <stop offset=".72" stop-color="#8b5170"/><stop offset=".86" stop-color="#e0804a"/><stop offset=".95" stop-color="#ffb35a"/><stop offset="1" stop-color="#ffd791"/>
  </linearGradient>
  <radialGradient id="sunBig" cx="${SUN.x}" cy="${SUN.y}" r="760" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff0c4" stop-opacity=".95"/><stop offset=".12" stop-color="#ffc766" stop-opacity=".7"/><stop offset=".38" stop-color="#ff8a3a" stop-opacity=".26"/><stop offset="1" stop-color="#ff7a2a" stop-opacity="0"/></radialGradient>
  <radialGradient id="sunCore" cx="${SUN.x}" cy="${SUN.y}" r="90" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#fff6dc"/><stop offset=".7" stop-color="#ffe0a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffcf85" stop-opacity="0"/></radialGradient>
  <filter id="clA" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0026 0.016" numOctaves="5" seed="12"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 .6  0 0 0 0 .34  2.3 0 0 0 -.98"/></filter>
  <filter id="clB" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0034 0.021" numOctaves="5" seed="31"/><feColorMatrix type="matrix" values="0 0 0 0 .36  0 0 0 0 .22  0 0 0 0 .46  2.4 0 0 0 -1.05"/></filter>
  <linearGradient id="cm" x1="0" y1="40" x2="0" y2="${HZ - 20}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".85"/><stop offset=".85" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <mask id="cmask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${HZ}"><rect width="${W}" height="${HZ}" fill="url(#cm)"/></mask>
  <linearGradient id="hz1" x1="0" y1="${HZ - 60}" x2="0" y2="${HZ + 40}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffb870" stop-opacity="0"/><stop offset="1" stop-color="#ffb870" stop-opacity=".62"/></linearGradient>
  <linearGradient id="hz2" x1="0" y1="${HZ - 40}" x2="0" y2="${HZ + 50}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e98a58" stop-opacity="0"/><stop offset="1" stop-color="#e98a58" stop-opacity=".5"/></linearGradient>
  <linearGradient id="gnd" x1="0" y1="${HZ}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8a5a48"/><stop offset=".12" stop-color="#4a3535"/><stop offset=".5" stop-color="#241c28"/><stop offset="1" stop-color="#0b0d1a"/></linearGradient>
  <radialGradient id="gSun" cx="${SUN.x}" cy="${HZ + 6}" r="720" gradientUnits="userSpaceOnUse" gradientTransform="translate(${SUN.x} ${HZ + 6}) scale(1 .28) translate(${-SUN.x} ${-(HZ + 6)})"><stop offset="0" stop-color="#ffcf85" stop-opacity=".85"/><stop offset=".5" stop-color="#ff9a4a" stop-opacity=".28"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient>
  <filter id="turf" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.5" numOctaves="3" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 .1  0 0 0 0 .1  0 0 0 0 .12  1.4 0 0 0 -.5"/></filter>
  <radialGradient id="sheen" cx="${SUN.x}" cy="${HZ + 120}" r="520" gradientUnits="userSpaceOnUse" gradientTransform="translate(${SUN.x} ${HZ + 120}) scale(1 .62) translate(${-SUN.x} ${-(HZ + 120)})"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".78"/><stop offset=".5" stop-color="#ff9a52" stop-opacity=".3"/><stop offset="1" stop-color="#ff9a52" stop-opacity="0"/></radialGradient>
  <linearGradient id="vig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030712" stop-opacity=".5"/><stop offset=".25" stop-color="#030712" stop-opacity="0"/><stop offset=".7" stop-color="#030712" stop-opacity="0"/><stop offset="1" stop-color="#030712" stop-opacity=".62"/></linearGradient>
  <linearGradient id="hf1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b87a72"/><stop offset="1" stop-color="#ee9c64"/></linearGradient>
  <linearGradient id="hf2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e4a68"/><stop offset="1" stop-color="#a8606a"/></linearGradient>
  <linearGradient id="hf3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d2540"/><stop offset="1" stop-color="#52344a"/></linearGradient>
  ${rowDefs.join("")}
  </defs>`);
  // sky, sun, clouds
  out.push(`<rect width="${W}" height="${HZ + 40}" fill="url(#sky)"/>`);
  out.push(`<rect width="${W}" height="${HZ + 40}" fill="url(#sunBig)"/>`);
  out.push(`<rect y="0" width="${W}" height="${HZ}" filter="url(#clB)" mask="url(#cmask)" opacity=".8"/>`);
  out.push(`<rect y="0" width="${W}" height="${HZ}" filter="url(#clA)" mask="url(#cmask)" opacity=".95"/>`);
  out.push(`<circle cx="${SUN.x}" cy="${SUN.y}" r="90" fill="url(#sunCore)"/>`);
  // far ridge + far turbines + haze
  out.push(`<path d="${hill(HZ + 4, 16, 0.006, 1.1, 1.2)}" fill="url(#hf1)"/>`);
  far.forEach((t) => out.push(tower(t)));
  out.push(`<rect y="${HZ - 60}" width="${W}" height="110" fill="url(#hz1)"/>`);
  // mid ridge + mid turbines + haze
  out.push(`<path d="${hill(HZ + 20, 26, 0.0052, 3.3, 1.6)}" fill="url(#hf2)"/>`);
  mid.forEach((t) => out.push(tower(t)));
  out.push(`<rect y="${HZ - 40}" width="${W}" height="120" fill="url(#hz2)"/>`);
  // near ridge + the big turbines
  out.push(`<path d="${hill(HZ + 48, 22, 0.0044, 5.2, 2)}" fill="url(#hf3)" stroke="#ffb870" stroke-opacity=".35" stroke-width="1.4"/>`);
  near.forEach((t) => out.push(tower(t)));
  // solar park ground
  out.push(`<rect y="${HZ + 44}" width="${W}" height="${H - HZ - 44}" fill="url(#gnd)"/>`);
  out.push(`<rect y="${HZ + 44}" width="${W}" height="${H - HZ - 44}" fill="url(#gSun)"/>`);
  out.push(`<rect y="${HZ + 44}" width="${W}" height="${H - HZ - 44}" filter="url(#turf)" opacity=".5"/>`);
  // rows far -> near: shadow, posts, face, cell lines
  rowFace.forEach((r, i) => {
    out.push(`<path d="${rowShadow[i]}" fill="#04060f" opacity="${r.z0 > 60 ? 0.25 : 0.5}"/>`);
    out.push(`<path d="${rowPosts[i]}" stroke="#0a0d18" stroke-width="${r.z0 < 20 ? 2.4 : 1.1}" fill="none"/>`);
    out.push(`<path d="${r.d}" fill="url(#fg${r.idx})" stroke="#0a1328" stroke-width="${r.z0 < 20 ? 1.6 : 0.6}" stroke-opacity=".9"/>`);
    if (rowLines[i].d) out.push(`<path d="${rowLines[i].d}" fill="none" stroke="#bcd0f6" stroke-opacity="${r.z0 < 30 ? 0.34 : 0.2}" stroke-width="${r.z0 < 20 ? 1 : 0.55}"/>`);
    out.push(rowVar[i]);
    out.push(`<path d="${rowEdge[i]}" stroke="#04070f" stroke-width="${r.z0 < 20 ? 3.2 : 1.4}" fill="none"/>`);
    // bright top edge: aluminium frame catching the sun
    out.push(`<path d="${r.d}" fill="none" stroke="#ffe2b8" stroke-opacity=".16" stroke-width="0.8"/>`);
  });
  // sun reflection sheen on the glass
  out.push(`<g style="mix-blend-mode:screen" opacity=".9"><rect y="${HZ + 44}" width="${W}" height="${H - HZ - 44}" fill="url(#sheen)"/></g>`);
  // mid-ground inverter station (right) and a wall inverter by the first rows (left)
  out.push(station(1130, 566, 1.0));
  out.push(rack(118, 668, 40, 3, { warm: 0.9 }));
  out.push(rack(56, 906, 96, 2, { warm: 0.5 }));
  out.push(rack(1330, 912, 104, 2, { warm: 0.9 }));
  out.push(`<rect width="${W}" height="${H}" fill="url(#vig)"/>`);
  out.push("</svg>");
  return out.join("\n");
};

const markup = svg();
const outDir = path.join(root, "public/images/backdrop");
fs.mkdirSync(outDir, { recursive: true });
if (process.argv.includes("--svg")) fs.writeFileSync(path.join(outDir, "scene.svg"), markup);
fs.writeFileSync(path.join(root, "lib/backdropLeds.json"), JSON.stringify(leds));

const exe = process.env.CHROME_PATH || undefined;
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1.6 });
await page.setContent(`<body style="margin:0;background:#000">${markup}</body>`);
const png = await page.screenshot({ type: "png" });
await browser.close();
await sharp(png).webp({ quality: 80, effort: 5 }).toFile(path.join(outDir, "scene.webp"));
await sharp(png).resize(1000).jpeg({ quality: 70 }).toFile(path.join(outDir, "_preview.jpg"));
console.log("scene.webp", Math.round(fs.statSync(path.join(outDir, "scene.webp")).size / 1024) + " KB");
