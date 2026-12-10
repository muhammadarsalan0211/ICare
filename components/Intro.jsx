"use client";
import { useEffect, useState } from "react";
import { LOGO } from "@/lib/logoParts.js";

// First-visit loader (about 3.6 s, then a curtain wipe). Everything is CSS keyframes, so it costs almost nothing:
//  - a dusk scene builds itself: wind turbines rise and start turning, solar panels slide in row by row, inverters drop in and light up;
//  - the logo assembles: the gear arrives from the left, the swooshes from the right, then "iCare" and "Technology" appear in the centre;
//  - a pop-up line: "We come to serve you first".
// layout.js sets <html data-intro="skip"> before paint for repeat visits, reduced motion and automated browsers
// (the hero waits for --intro-delay, see globals.css and introDelay() in Motion.jsx).
export const INTRO_SECONDS = 3.7;

const BLADE = "M-1.8 -5C-5 -13 -6.1 -26 -4.7 -39C-3.2 -62 -1.5 -86 .5 -100C1.5 -84 2.6 -60 3.2 -40C3.6 -26 3.2 -13 1.9 -5Z";
const HZ = 572;
// [x, ground y, hub height, delay, spin seconds, start angle]
const TURBINES = [
  [118, HZ + 30, 250, 0.15, 7, 10], [292, HZ + 22, 170, 0.3, 8.5, 70], [452, HZ + 16, 110, 0.42, 9.5, 130],
  [1148, HZ + 16, 112, 0.36, 9, 200], [1308, HZ + 22, 176, 0.24, 8, 260], [1486, HZ + 30, 262, 0.1, 7.5, 320],
];
const INVERTERS = [[196, 0], [330, 1], [1196, 2], [1330, 3]];

// Solar rows in perspective: z = distance in metres. Panels in each row slide in from alternating sides.
const F = 760, CAM = 5, VX = 800;
const P = (X, Y, Z) => `${(VX + (X * F) / Z).toFixed(1)} ${(HZ + ((CAM - Y) * F) / Z).toFixed(1)}`;
const PANELS = (() => {
  const out = [];
  [34, 24, 17, 12.4].forEach((z, r) => {
    const per = 6, wdt = 2.6, gap = 0.18;
    for (let i = 0; i < per; i++) {
      const x0 = (i - per / 2) * (wdt + gap), x1 = x0 + wdt;
      out.push({ d: `M${P(x0, 0.7, z)}L${P(x1, 0.7, z)}L${P(x1, 1.9, z + 1.05)}L${P(x0, 1.9, z + 1.05)}Z`, delay: 0.55 + r * 0.14 + i * 0.05, dir: i % 2 ? 1 : -1 });
    }
  });
  return out;
})();

function Scene() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" focusable="false">
      <defs>
        <linearGradient id="ldSky" x1="0" y1="0" x2="0" y2={HZ} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#050a1b" /><stop offset=".45" stopColor="#101c40" /><stop offset=".75" stopColor="#6a3f66" /><stop offset=".92" stopColor="#e0804a" /><stop offset="1" stopColor="#ffc47a" /></linearGradient>
        <radialGradient id="ldSun" cx="800" cy={HZ} r="560" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffe9b8" stopOpacity=".95" /><stop offset=".2" stopColor="#ffb55a" stopOpacity=".55" /><stop offset="1" stopColor="#ff8a3a" stopOpacity="0" /></radialGradient>
        <linearGradient id="ldGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d99560" /><stop offset=".3" stopColor="#6a6288" /><stop offset=".6" stopColor="#2b4a86" /><stop offset="1" stopColor="#0f2247" /></linearGradient>
        <linearGradient id="ldGround" x1="0" y1={HZ} x2="0" y2="900" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#6a4a44" /><stop offset=".25" stopColor="#2a2030" /><stop offset="1" stopColor="#070a16" /></linearGradient>
        <linearGradient id="ldBlade" x1="-6" y1="0" x2="4" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#1c1830" /><stop offset=".6" stopColor="#2a2240" /><stop offset="1" stopColor="#f0b078" /></linearGradient>
        <linearGradient id="ldInv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#eef0f3" /><stop offset=".6" stopColor="#b6bdc8" /><stop offset="1" stopColor="#778091" /></linearGradient>
      </defs>
      <rect width="1600" height={HZ + 30} fill="url(#ldSky)" />
      <rect width="1600" height={HZ + 30} fill="url(#ldSun)" />
      {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={(i * 397 + 53) % 1600} cy={(i * 211 + 17) % 330} r={0.8 + (i % 3) * 0.4} fill="#fff" opacity=".5" />)}
      <path d={`M-20 ${HZ + 40}L-20 ${HZ - 4}C240 ${HZ - 24} 460 ${HZ - 2} 700 ${HZ - 10}S1180 ${HZ - 26} 1400 ${HZ - 8}S1560 ${HZ - 18} 1620 ${HZ - 6}L1620 ${HZ + 40}Z`} fill="#3a2c4a" />
      <rect y={HZ + 8} width="1600" height={900 - HZ - 8} fill="url(#ldGround)" />
      {TURBINES.map(([x, gy, h, d, spin, a], i) => {
        const hubY = gy - h, bw = h * 0.034, tw = bw * 0.55, bl = h * 0.5;
        return (
          <g key={i} className="ld-rise" style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${gy}px` }}>
            <path d={`M${x - bw / 2} ${gy}L${x - tw / 2} ${hubY}L${x + tw / 2} ${hubY}L${x + bw / 2} ${gy}Z`} fill="#1d1932" />
            <path d={`M${x + bw / 2 - 1.2} ${gy}L${x + tw / 2 - 0.6} ${hubY}L${x + tw / 2} ${hubY}L${x + bw / 2} ${gy}Z`} fill="#f0a56a" opacity=".6" />
            <rect x={x - h * 0.03} y={hubY - h * 0.016} width={h * 0.09} height={h * 0.034} rx={h * 0.01} fill="#2a2240" />
            <g style={{ transformOrigin: `${x}px ${hubY}px`, animation: `rotor ${spin}s linear ${-(a / 360) * spin}s infinite` }}>
              <g transform={`translate(${x} ${hubY}) scale(${bl / 100})`}>
                {[0, 120, 240].map((r) => <path key={r} d={BLADE} fill="url(#ldBlade)" transform={`rotate(${r})`} />)}
                <circle r="4.6" fill="#2a2240" />
              </g>
            </g>
          </g>
        );
      })}
      {PANELS.map((p, i) => (
        <g key={i} className="ld-slide" style={{ animationDelay: `${p.delay}s`, "--from": `${p.dir * 420}px` }}>
          <path d={p.d} fill="url(#ldGlass)" stroke="#0a1328" strokeWidth="1.4" />
          <path d={p.d} fill="none" stroke="#bcd0f6" strokeOpacity=".28" strokeWidth=".8" />
        </g>
      ))}
      {INVERTERS.map(([x, i]) => (
        <g key={x} className="ld-drop" style={{ animationDelay: `${1.15 + i * 0.12}s` }}>
          <ellipse cx={x + 34} cy="842" rx="52" ry="7" fill="#02040b" opacity=".5" />
          <rect x={x} y="742" width="68" height="94" rx="6" fill="url(#ldInv)" />
          <rect x={x + 9} y="754" width="50" height="26" rx="4" fill="#0b1426" stroke="#5d6676" strokeWidth="1" />
          <rect x={x + 14} y="759" width="22" height="3" rx="1" fill="#46e08a" /><rect x={x + 14} y="766" width="32" height="2.5" rx="1" fill="#7fb4ff" opacity=".7" />
          <circle className="ld-led" cx={x + 22} cy="792" r="2.2" fill="#46e08a" style={{ animationDelay: `${1.6 + i * 0.1}s` }} /><circle className="ld-led" cx={x + 32} cy="792" r="2.2" fill="#ffbf3a" style={{ animationDelay: `${1.9 + i * 0.1}s` }} />
          {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={x + 10 + k * 8} y="802" width="3" height="26" rx="1" fill="#6f7888" opacity=".55" />)}
        </g>
      ))}
    </svg>
  );
}

// The logo split in four parts so each can arrive on its own. Colours are the logo's own (grey gear, navy swooshes and "Care"),
// with a thin white outline that follows the shapes (no box), so the navy stays readable on the dark scene.
// one logo shape with a thin white outline underneath (plain paths, no SVG filter, so it stays cheap to animate)
const Part = ({ p }) => <><path d={p.d} transform={p.t} fill="#fff" stroke="#fff" strokeWidth="8" strokeLinejoin="round" /><path d={p.d} transform={p.t} fill={p.fill} /></>;

function LogoAssembly() {
  return (
    <svg viewBox={LOGO.viewBox} className="w-[min(80vw,42rem)] overflow-visible" role="img" aria-label="iCare Technology" focusable="false">
      <g className="ld-from-left" style={{ animationDelay: "0.85s" }}>{LOGO.gear.map((p, i) => <Part key={i} p={p} />)}</g>
      <g className="ld-from-right" style={{ animationDelay: "0.95s" }}>{LOGO.hands.map((p, i) => <Part key={i} p={p} />)}</g>
      {LOGO.icare.map((p, i) => <g key={i} className="ld-letter" style={{ animationDelay: `${1.75 + i * 0.1}s` }}><Part p={p} /></g>)}
      {LOGO.tech.map((p, i) => <g key={i} className="ld-letter" style={{ animationDelay: `${2.3 + i * 0.05}s` }}><Part p={p} /></g>)}
    </svg>
  );
}

export default function Intro() {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    try { sessionStorage.setItem("icare_intro", "1"); } catch {}
    const t = setTimeout(() => setGone(true), (INTRO_SECONDS + 1) * 1000);
    return () => clearTimeout(t);
  }, []);
  if (gone) return null;
  return (
    <div className="intro" aria-hidden>
      <Scene />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_46rem_22rem_at_50%_46%,rgb(4_9_24/0.62),transparent_72%)]" />
      <div className="relative flex flex-col items-center px-4 pb-10">
        <LogoAssembly />
        <p className="ld-pop mt-5 rounded-full border border-accent/60 bg-night/70 px-6 py-2.5 font-display text-[clamp(0.85rem,0.6rem+0.9vw,1.2rem)] font-semibold tracking-wide text-accent-300 shadow-[0_0_2.5rem_-0.5rem_rgb(245,167,18,0.55)]" style={{ animationDelay: "3s" }}>We come to serve you first</p>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10"><span className="ld-progress block h-full origin-left bg-gradient-to-r from-accent-300 to-accent" /></div>
    </div>
  );
}
