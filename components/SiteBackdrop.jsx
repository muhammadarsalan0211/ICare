"use client";
import { usePathname } from "next/navigation";
import { TURBINES, W, H, SUN } from "@/lib/backdrop.mjs";
import LEDS from "@/lib/backdropLeds.json";

// The site-wide background: one fixed, full-viewport scene (golden-hour sky, wind farm, solar park, inverters) that
// stays put while the page scrolls over it. The picture is a pre-rendered image (scripts/build-backdrop.mjs); only the
// turbine rotors and the inverter lights are live, and they are transform/opacity animations the GPU composites,
// so scrolling stays smooth. Shown on the home page; other routes keep their plain background.
//
// The stage is a 16:9 box that always covers the viewport, so percentages inside it match the picture exactly.

// Rotor colours per distance: far = hazy and light, near = backlit silhouette with a warm rim.
const BLADE = {
  far: ["#d9b3a6", "#a97d86"],
  mid: ["#b58a8c", "#6e4a62"],
  near: ["#6a5260", "#1c1830"],
};

// One blade pointing up (tip at y = -100), tapering from a wide root to a thin tip, like a real aerofoil.
const BLADE_D = "M-1.8 -5C-5 -13 -6.1 -26 -4.7 -39C-3.2 -62 -1.5 -86 .5 -100C1.5 -84 2.6 -60 3.2 -40C3.6 -26 3.2 -13 1.9 -5Z";

function Rotor({ t }) {
  const [lit, dark] = BLADE[t.tone];
  const id = `bl-${t.tone}`;
  const size = t.blade * 2.1;
  return (
    <div className="absolute will-change-transform motion-reduce:[animation:none]"
      style={{ left: `${((t.x - size / 2) / W) * 100}%`, top: `${((t.hubY - size / 2) / H) * 100}%`, width: `${(size / W) * 100}%`, height: `${(size / H) * 100}%`, animation: `rotor ${t.speed}s linear -${((t.phase / 360) * t.speed).toFixed(2)}s infinite` }}>
      <svg viewBox="-105 -105 210 210" className="h-full w-full overflow-visible" focusable="false">
        <defs><linearGradient id={id} x1="-6" y1="0" x2="4" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={dark} /><stop offset=".55" stopColor={dark} /><stop offset="1" stopColor={lit} /></linearGradient></defs>
        {[0, 120, 240].map((a) => <path key={a} d={BLADE_D} fill={`url(#${id})`} transform={`rotate(${a})`} />)}
        <circle r="4.6" fill={dark} /><circle r="3.1" cx="-.8" cy="-.8" fill={lit} opacity=".55" />
      </svg>
    </div>
  );
}

export default function SiteBackdrop() {
  const home = usePathname() === "/";
  if (!home) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-night">
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: "max(100vw, 177.78svh)", aspectRatio: "16 / 9" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/backdrop/scene.webp" alt="" width={2560} height={1440} fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full select-none" draggable={false} />
        {/* the sun brightens a little as the hero calculator is raised (--hero-load) */}
        <div className="absolute rounded-full" style={{ left: `${((SUN.x - 520) / W) * 100}%`, top: `${((SUN.y - 520) / H) * 100}%`, width: `${(1040 / W) * 100}%`, height: `${(1040 / H) * 100}%`, background: "radial-gradient(closest-side, rgb(255 214 140 / 0.5), rgb(255 170 70 / 0.16) 45%, transparent 72%)", opacity: "calc(0.45 + var(--hero-load, 0.16) * 0.7)", animation: "flare 6s ease-in-out infinite" }} />
        {TURBINES.map((t, i) => <Rotor key={i} t={t} />)}
        {LEDS.map(([x, y, c, s], i) => <span key={i} className="absolute rounded-full motion-reduce:[animation:none]" style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: "0.28%", aspectRatio: "1", transform: "translate(-50%,-50%)", background: c, boxShadow: `0 0 0.5rem ${c}`, animation: `led ${s}s ease-in-out infinite` }} />)}
      </div>
      <div className="grain absolute inset-0" />
    </div>
  );
}
