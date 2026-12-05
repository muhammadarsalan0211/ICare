"use client";
import { useEffect, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { introDelay } from "./Motion.jsx";

// "First light": a full-bleed dawn. If public/images/hero/hero.jpg exists (passed in as `photo`) a real photograph is
// used with the same parallax, grading and light; otherwise a code-drawn vector scene is shown.
//
// PERFORMANCE DESIGN (measured: one big animated SVG repainted the whole scene every frame and, with blur and
// blend modes on top, dropped frames while scrolling). So:
//  - the scene is split into separate stacked layers; every SVG is STATIC (painted once);
//  - everything that moves is a transform/opacity change on a whole layer (cursor parallax, scroll lift, cloud drift,
//    ray shimmer, flare, light sweep, embers, stars), which the browser composites on the GPU without repainting;
//  - no backdrop blur and no blend modes anywhere in the hero;
//  - all hero animations are paused while the hero is off screen (data-live, see globals.css).
// The calculator drives --hero-load (sun halo and reflection brighten as the monthly bill goes up).

const W = 1600, H = 900, HZ = 560, VX = 800, F = 900, CAM = 1.6, SUN_Y = 526, RY = HZ + 105;
const proj = (X, Z) => `${Math.round(VX + (X * F) / Z)} ${Math.round(HZ + (CAM * F) / Z)}`;

// Panel rows in perspective (computed once; deterministic so server and client markup match).
const ROWS = (() => {
  const near = [], lines = [], shadow = [];
  for (let i = 0; i < 28; i++) {
    const z0 = 4 + i * 1.5, z1 = z0 + 1.1;
    if (z0 > 20) { // far rows: one continuous band is indistinguishable from separate panels
      near.push(`M${proj(-30, z0)}L${proj(30, z0)}L${proj(30, z1)}L${proj(-30, z1)}Z`);
      continue;
    }
    const reach = Math.min(30, 0.95 * z0), parts = [];
    shadow.push(`M${proj(-30, z1)}L${proj(30, z1)}L${proj(30, z1 + 0.55)}L${proj(-30, z1 + 0.55)}Z`);
    for (let x = -Math.ceil(reach / 2.05) * 2.05; x < reach; x += 2.05) {
      const x1 = x + 1.85;
      parts.push(`M${proj(x, z0)}L${proj(x1, z0)}L${proj(x1, z1)}L${proj(x, z1)}Z`);
      if (i < 17) {
        const zm = (z0 + z1) / 2, t = 1.85 / 4;
        lines.push(`M${proj(x, zm)}L${proj(x1, zm)}M${proj(x + t, z0)}L${proj(x + t, z1)}M${proj(x + 2 * t, z0)}L${proj(x + 2 * t, z1)}M${proj(x + 3 * t, z0)}L${proj(x + 3 * t, z1)}`);
      }
    }
    near.push(parts.join(""));
  }
  return { d: near, lines: lines.join(""), shadow: shadow.join("") };
})();

// Mountain ridgelines: deterministic "ridged" noise (sharp peaks, softer valleys) so server and client match.
const ridge = (base, amp, seed, freq) => {
  let d = `M-40 ${HZ} L-40 ${base}`;
  for (let x = -40; x <= 1640; x += 14) {
    let n = 0, a = 1, f = freq;
    for (let o = 0; o < 4; o++) { n += a * Math.pow(1 - Math.abs(Math.sin(x * f + seed * (o + 1.7) + o * 2.3)), 1.4); a *= 0.5; f *= 2.1; }
    d += ` L${x} ${(base - (n / 1.875) * amp).toFixed(1)}`;
  }
  return `${d} L1640 ${HZ}Z`;
};
const RIDGES = [ridge(HZ - 6, 118, 1.3, 0.0042), ridge(HZ - 4, 72, 4.1, 0.0068), ridge(HZ - 2, 30, 7.7, 0.011)];
// sun-through-cloud light shafts: irregular angles and widths, upper half only
const SHAFTS = [[-64, 14], [-41, 24], [-23, 10], [-6, 30], [13, 12], [31, 22], [52, 11], [68, 18]];
const STARS = Array.from({ length: 56 }, (_, i) => ({ x: (i * 733 + 97) % W, y: (i * 397 + 31) % 330, r: 0.7 + (i % 4) * 0.35 }));
// a few HTML stars that twinkle (opacity only, composited); positions in % of the sky area
const TWINKLE = Array.from({ length: 10 }, (_, i) => ({ l: (i * 37 + 9) % 94, t: (i * 53 + 7) % 78, s: 2 + (i % 3), d: (i % 5) * 0.8, dur: 3.5 + (i % 4) }));
// embers rising from the horizon (HTML, transform + opacity only)
const MOTES = Array.from({ length: 14 }, (_, i) => ({ l: 6 + ((i * 577) % 88), b: (i * 53) % 14, s: 3 + (i % 3), dur: 11 + (i % 5) * 2.4, d: (i * 1.3) % 11 }));
const CLOUDS = [[330, 392, 560, 13], [1230, 352, 600, 11], [800, 452, 460, 8], [180, 296, 400, 9], [1380, 446, 380, 7], [640, 330, 300, 6]];

// One stacked SVG that maps to the hero box exactly like every other layer (same viewBox and slice).
const Svg = ({ children }) => <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" focusable="false">{children}</svg>;
// A whole-layer wrapper: only transform/opacity are ever changed on it.
const Layer = ({ children, className = "", ...rest }) => <motion.div className={`absolute inset-0 will-change-transform ${className}`} {...rest}>{children}</motion.div>;

export default function HeroScene({ photo = null }) {
  const root = useRef(null);
  const rm = useReducedMotion();
  const d0 = introDelay();

  // Pause every hero animation while the hero is not visible.
  useEffect(() => {
    const el = root.current?.parentElement;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => { el.dataset.live = String(e.isIntersecting); });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Cursor position relative to the window centre, -0.5 .. 0.5.
  const nx = useMotionValue(0), ny = useMotionValue(0);
  useEffect(() => {
    if (rm || window.matchMedia("(pointer: coarse)").matches) return;
    const move = (e) => { nx.set(e.clientX / window.innerWidth - 0.5); ny.set(e.clientY / window.innerHeight - 0.5); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [nx, ny, rm]);
  const spring = { stiffness: 60, damping: 18, mass: 0.6 };
  const cloudX = useSpring(useTransform(nx, (v) => v * -22), spring);
  const sunX = useSpring(useTransform(nx, (v) => v * -34), spring), sunYc = useSpring(useTransform(ny, (v) => v * -18), spring);
  const arrX = useSpring(useTransform(nx, (v) => v * 22), spring);
  const photoX = useSpring(useTransform(nx, (v) => v * -24), spring), photoY = useSpring(useTransform(ny, (v) => v * -12), spring);

  const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end start"] });
  const sunLift = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const arrDrop = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const warm = useTransform(scrollYProgress, [0, 1], [0, 0.32]);
  const photoScroll = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const still = rm ? { x: 0, y: 0 } : null;
  const sunOrigin = { transformOrigin: `${VX}px ${SUN_Y}px` };

  const grade = <>
      {/* grading: keeps the headline readable on the left and the instrument bar legible at the bottom, plus a soft vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(6_14_32/0.66),transparent_58%),linear-gradient(0deg,rgb(6_14_32/0.6),transparent_34%),radial-gradient(ellipse_at_50%_58%,transparent_50%,rgb(3_8_20/0.6)_100%)]" />
      <div className="grain pointer-events-none absolute inset-0" />
    </>;

  if (photo) {
    return (
      <div ref={root} aria-hidden className="absolute inset-0 -z-10 overflow-hidden bg-night">
        <Layer style={still || { x: photoX, y: photoY }}>
          <motion.div className="absolute -inset-[4%] will-change-transform" style={{ y: rm ? 0 : photoScroll }} initial={{ scale: rm ? 1 : 1.12, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 2.4, delay: 0.1 + d0, ease: [0.16, 1, 0.3, 1] }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" fetchPriority="high" decoding="async" className="h-full w-full object-cover" />
          </motion.div>
        </Layer>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_50%_52%,rgb(255_168_60/0.22),transparent_70%)]" />
        {grade}
      </div>
    );
  }

  return (
    <div ref={root} aria-hidden className="absolute inset-0 -z-10 overflow-hidden bg-night">
      {/* 1. sky + stars + all shared definitions (static) */}
      <Svg>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2={HZ} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#050b1b" /><stop offset=".45" stopColor="#0a1630" /><stop offset=".7" stopColor="#1a2547" />
            <stop offset=".84" stopColor="#5e3647" /><stop offset=".94" stopColor="#d9731f" /><stop offset="1" stopColor="#ffb83d" />
          </linearGradient>
          <radialGradient id="glow" cx={VX} cy={SUN_Y} r="640" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffe3a1" stopOpacity=".95" /><stop offset=".16" stopColor="#ffb83d" stopOpacity=".62" /><stop offset=".5" stopColor="#ff7a1a" stopOpacity=".18" /><stop offset="1" stopColor="#ff7a1a" stopOpacity="0" /></radialGradient>
          <radialGradient id="disc" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffffff" /><stop offset=".5" stopColor="#fff7dc" /><stop offset=".8" stopColor="#ffe3a1" stopOpacity=".85" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient>
          <radialGradient id="bloom" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff3cf" stopOpacity=".9" /><stop offset=".35" stopColor="#ffd27a" stopOpacity=".45" /><stop offset="1" stopColor="#ffb83d" stopOpacity="0" /></radialGradient>
          <linearGradient id="r1" x1="0" y1={HZ - 120} x2="0" y2={HZ} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#7d5566" /><stop offset="1" stopColor="#d98a55" /></linearGradient>
          <linearGradient id="r2" x1="0" y1={HZ - 75} x2="0" y2={HZ} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#43304f" /><stop offset="1" stopColor="#8a5560" /></linearGradient>
          <linearGradient id="r3" x1="0" y1={HZ - 30} x2="0" y2={HZ} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#171a33" /><stop offset="1" stopColor="#3a2a40" /></linearGradient>
          <filter id="turf" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.015 0.7" numOctaves="2" seed="5" /><feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.14  0 0 0 0 0.2  0 0 0 1.1 -0.45" /></filter>
          <linearGradient id="ray" x1="0" y1={SUN_Y} x2="0" y2="-700" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffd27a" stopOpacity=".34" /><stop offset=".7" stopColor="#ffd27a" stopOpacity="0" /></linearGradient>
          <radialGradient id="cloud"><stop offset="0" stopColor="#ff9a55" stopOpacity=".34" /><stop offset=".55" stopColor="#8a5a78" stopOpacity=".16" /><stop offset="1" stopColor="#8a5a78" stopOpacity="0" /></radialGradient>
          <linearGradient id="flareH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffd27a" stopOpacity="0" /><stop offset=".5" stopColor="#fff3cf" stopOpacity=".95" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></linearGradient>
          <linearGradient id="ridgeFar" x1="0" y1={HZ - 80} x2="0" y2={HZ} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#7a4a55" /><stop offset=".55" stopColor="#3a2c4a" /><stop offset="1" stopColor="#1d1d3a" /></linearGradient>
          <linearGradient id="ground" x1="0" y1={HZ} x2="0" y2={H} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#12182c" /><stop offset="1" stopColor="#060e20" /></linearGradient>
          <linearGradient id="glass" x1="0" y1={HZ} x2="0" y2={H} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#8a5f58" /><stop offset=".1" stopColor="#2c4a82" /><stop offset=".55" stopColor="#193868" /><stop offset="1" stopColor="#0d2145" /></linearGradient>
          <radialGradient id="reflect" cx={VX} cy={RY} r="380" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffd27a" stopOpacity=".78" /><stop offset=".45" stopColor="#ff9a2a" stopOpacity=".3" /><stop offset="1" stopColor="#ff7a1a" stopOpacity="0" /></radialGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <radialGradient id="haze" cx={VX} cy={HZ} r="900" gradientUnits="userSpaceOnUse" gradientTransform={`translate(${VX} ${HZ}) scale(1 .09) translate(${-VX} ${-HZ})`}><stop offset="0" stopColor="#ffc861" stopOpacity=".85" /><stop offset=".5" stopColor="#ff8a2a" stopOpacity=".3" /><stop offset="1" stopColor="#ff7a1a" stopOpacity="0" /></radialGradient>
          <g id="pshape">{ROWS.d.map((d, i) => <path key={i} d={d} />)}</g>
          <mask id="pmask" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}><use href="#pshape" fill="#fff" /></mask>
        </defs>
        <rect width={W} height={H} fill="#0a1020" />
        <rect width={W} height={HZ} fill="url(#sky)" />
        {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity=".4" />)}
      </Svg>
      <div className="absolute inset-x-0 top-0 h-[34%]" aria-hidden>
        {TWINKLE.map((s, i) => <span key={i} className="absolute rounded-full bg-white" style={{ left: `${s.l}%`, top: `${s.t}%`, width: s.s, height: s.s, opacity: 0.3, animation: `twinkle ${s.dur}s ease-in-out ${s.d}s infinite` }} />)}
      </div>

      {/* 2. clouds: the whole layer drifts (compositor) */}
      <Layer style={still || { x: cloudX }}>
        <div className="absolute inset-0 will-change-transform" style={{ animation: "cloud 80s ease-in-out infinite alternate" }}>
          <Svg>{CLOUDS.map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#cloud)" />)}</Svg>
        </div>
      </Layer>
      <motion.div className="pointer-events-none absolute inset-x-0 top-0 h-[64%] bg-[#ffb347]" style={{ opacity: rm ? 0 : warm }} />

      {/* 3. sun: glow + disc (static art), rays and flare shimmer by opacity; the layer rises, follows the cursor and lifts on scroll */}
      <Layer style={still || { x: sunX, y: sunYc }}>
        <Layer style={still || { y: sunLift }}>
          <Layer initial={{ y: rm ? 0 : "19%", opacity: rm ? 1 : 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 2.6, delay: 0.1 + d0, ease: [0.16, 1, 0.3, 1] }}>
            <Svg>
              <circle cx={VX} cy={SUN_Y} r="640" fill="url(#glow)" style={{ opacity: "calc(0.72 + var(--hero-load, 0.16) * 0.28)" }} />
              <circle cx={VX} cy={SUN_Y} r="190" fill="url(#bloom)" style={{ opacity: "calc(0.8 + var(--hero-load, 0.16) * 0.2)" }} />
              <circle cx={VX} cy={SUN_Y} r="64" fill="url(#disc)" />
            </Svg>
            <div className="absolute inset-0" style={{ animation: "ray 6s ease-in-out infinite" }}>
              <Svg>{SHAFTS.map(([a, w], i) => <polygon key={i} points={`${VX},${SUN_Y} ${VX - w},-700 ${VX + w},-700`} fill="url(#ray)" opacity={0.45 + (i % 3) * 0.2} transform={`rotate(${a} ${VX} ${SUN_Y})`} />)}</Svg>
            </div>
            <div className="absolute inset-0" style={{ animation: "flare 5s ease-in-out infinite" }}>
              <Svg>
                <ellipse cx={VX} cy={SUN_Y} rx="820" ry="3" fill="url(#flareH)" />
                <ellipse cx={VX} cy={SUN_Y} rx="520" ry="12" fill="url(#flareH)" opacity=".22" />
              </Svg>
            </div>
          </Layer>
        </Layer>
      </Layer>

      {/* 4. ridges, ground and the perspective array (static art; the layer follows the cursor and drops slightly on scroll) */}
      <Layer style={still || { x: arrX, y: arrDrop }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4, delay: 0.3 + d0 }}>
        <Svg>
          <path d={RIDGES[0]} fill="url(#r1)" />
          <path d={RIDGES[1]} fill="url(#r2)" />
          <path d={RIDGES[2]} fill="url(#r3)" stroke="#ffb454" strokeOpacity=".16" strokeWidth="1" />
          <rect x="-40" y={HZ - 1} width={W + 80} height={H - HZ + 61} fill="url(#ground)" />
          <rect x="-40" y={HZ} width={W + 80} height={H - HZ + 60} filter="url(#turf)" opacity=".55" />
          <path d={ROWS.shadow} fill="#02050f" opacity=".5" />
          <ellipse cx={VX} cy={RY} rx="470" ry="190" fill="url(#reflect)" style={{ opacity: "calc(0.55 + var(--hero-load, 0.16) * 0.45)" }} />
          <use href="#pshape" fill="url(#glass)" stroke="#0a1730" strokeOpacity=".9" strokeWidth="1.3" />
          <path d={ROWS.lines} fill="none" stroke="#8fb2e8" strokeOpacity=".22" strokeWidth="0.8" />
          <ellipse cx={VX} cy={HZ} rx="1100" ry="70" fill="url(#haze)" />
        </Svg>
        {/* the light sweeps run in their own small layer, clipped to the panels */}
        <div className="absolute inset-0 will-change-transform">
        <Svg>
          <g mask="url(#pmask)">
            <ellipse cx={VX} cy={RY} rx="400" ry="170" fill="url(#reflect)" style={{ opacity: "calc(0.45 + var(--hero-load, 0.16) * 0.4)" }} />
            <rect x="0" y={HZ - 30} width="240" height="360" fill="url(#beam)" style={{ animation: "sweep 7s ease-in-out infinite", animationDelay: "calc(var(--intro-delay) + 2.4s)" }} />
            <rect x="0" y={HZ - 30} width="120" height="360" fill="url(#beam)" opacity=".6" style={{ animation: "sweep 7s ease-in-out infinite", animationDelay: "calc(var(--intro-delay) + 3.1s)" }} />
          </g>
        </Svg>
        </div>
      </Layer>

      {/* 5. embers rising from the horizon (transform + opacity only) */}
      <div className="absolute inset-x-0 bottom-[34%] h-[16%]" aria-hidden>
        {MOTES.map((m, i) => <span key={i} className="absolute rounded-full bg-accent-300" style={{ left: `${m.l}%`, bottom: `${m.b}%`, width: m.s, height: m.s, opacity: 0, animation: `mote ${m.dur}s linear infinite`, animationDelay: `calc(var(--intro-delay) + ${m.d.toFixed(1)}s)` }} />)}
      </div>

      {grade}
    </div>
  );
}
