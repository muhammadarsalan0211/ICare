// Shared description of the site-wide background scene (1600 x 900 scene units).
// scripts/build-backdrop.mjs paints the static picture (public/images/backdrop/scene.webp) from this data, and
// components/SiteBackdrop.jsx puts the live parts (spinning rotors, inverter lights) on top at the same positions.

export const W = 1600, H = 900;
export const HZ = 492;                  // horizon line
export const SUN = { x: 1030, y: 478 }; // low sun, just above the far hills

// Wind turbines. `base` is where the tower meets the ground, `h` the hub height (all in scene units).
// tone: far (hazy, small) -> mid -> near (large, backlit silhouette). `speed` = seconds per revolution, `phase` = start angle.
export const TURBINES = [
  // far wind farm on the distant ridge
  ...[60, 148, 232, 318, 402, 470, 560, 622, 700, 770, 842, 928, 1004, 1210, 1290, 1368, 1450, 1536].map((x, i) => ({
    x, base: HZ + 6 - (i % 3), h: 40 + ((i * 7) % 5) * 5, tone: "far", speed: 15 + (i % 4) * 2.5, phase: (i * 47) % 360,
  })),
  // middle ridge
  { x: 128, base: HZ + 22, h: 118, tone: "mid", speed: 11, phase: 20 },
  { x: 384, base: HZ + 24, h: 134, tone: "mid", speed: 12.5, phase: 80 },
  { x: 652, base: HZ + 20, h: 104, tone: "mid", speed: 10.5, phase: 140 },
  { x: 1180, base: HZ + 22, h: 112, tone: "mid", speed: 12, phase: 200 },
  { x: 1362, base: HZ + 26, h: 140, tone: "mid", speed: 13, phase: 260 },
  { x: 1560, base: HZ + 24, h: 122, tone: "mid", speed: 11.5, phase: 320 },
  // near ridge: the two big framing turbines
  { x: 118, base: HZ + 50, h: 330, tone: "near", speed: 14, phase: 10 },
  { x: 1470, base: HZ + 54, h: 290, tone: "near", speed: 16, phase: 70 },
].map((t) => ({ ...t, hubY: t.base - t.h, blade: Math.round(t.h * (t.tone === "far" ? 0.55 : 0.5)) }));
