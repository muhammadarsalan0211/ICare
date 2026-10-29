"use client";
import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform, useScroll } from "motion/react";
import { introDelay } from "./Motion.jsx";

const spring = { stiffness: 70, damping: 16, mass: 0.6 };

// A parallax layer: follows the cursor by (kx, ky) px with a soft spring.
function useLayer(nx, ny, kx, ky) {
  return { x: useSpring(useTransform(nx, (v) => v * kx), spring), y: useSpring(useTransform(ny, (v) => v * ky), spring) };
}

// Decorative animated solar scene (original illustration, no real photography).
// Layers drift at different depths with the cursor, the whole scene eases up as you scroll,
// a light glint sweeps across the panels and small sparks rise from them.
export default function HeroScene() {
  const wrap = useRef(null);
  const panels = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) panels.push({ r, c });
  const d0 = introDelay();

  // Cursor position relative to the window centre, -0.5 .. 0.5.
  const nx = useMotionValue(0), ny = useMotionValue(0);
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const move = (e) => { nx.set(e.clientX / window.innerWidth - 0.5); ny.set(e.clientY / window.innerHeight - 0.5); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [nx, ny]);
  const glow = useLayer(nx, ny, -34, -22), sun = useLayer(nx, ny, -20, -14), arr = useLayer(nx, ny, 12, 8), chips = useLayer(nx, ny, 30, 20);

  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end start"] });
  const lift = useTransform(scrollYProgress, [0, 1], [0, 70]);

  const shape = ({ r, c }) => {
    const x = 60 + c * 118 - r * 22, y = 40 + r * 70;
    return { x, y, d: `M${x} ${y + 62} L${x + 22} ${y} H${x + 120} L${x + 100} ${y + 62}Z` };
  };

  return (
    <motion.div ref={wrap} style={{ y: lift }} className="relative mx-auto aspect-[1/0.92] w-full max-w-[40rem]" aria-hidden>
      <motion.div style={glow} className="absolute -inset-8 rounded-full bg-accent/20 blur-3xl" />

      {/* rising sparks */}
      {Array.from({ length: 16 }).map((_, i) => (
        <span key={i} className="absolute rounded-full bg-accent-300" style={{ left: `${(i * 37 + 8) % 92}%`, bottom: "6%", width: `${0.18 + (i % 3) * 0.1}rem`, height: `${0.18 + (i % 3) * 0.1}rem`, opacity: 0, animation: `rise ${8 + (i % 5) * 2}s linear infinite`, animationDelay: `calc(var(--intro-delay) + ${(i * 0.9).toFixed(1)}s)` }} />
      ))}

      <svg viewBox="0 0 600 550" className="relative h-full w-full overflow-visible">
        <defs>
          <linearGradient id="hp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3a69b8" /><stop offset="1" stopColor="#0f2547" /></linearGradient>
          <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".6" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <linearGradient id="glint" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <radialGradient id="sun"><stop offset="0" stopColor="#fff3cf" /><stop offset=".45" stopColor="#ffc54d" /><stop offset="1" stopColor="#f5a712" /></radialGradient>
          <radialGradient id="glow"><stop offset="0" stopColor="#ffd27a" stopOpacity=".7" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient>
          <clipPath id="panelsClip">{panels.map((p, i) => <path key={i} d={shape(p).d} />)}</clipPath>
        </defs>

        <motion.g style={sun}>
          <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, delay: 0.2 + d0 }} style={{ transformOrigin: "470px 120px" }}>
            <circle cx="470" cy="120" r="130" fill="url(#glow)" />
            <g style={{ transformOrigin: "470px 120px", animation: "spin-slow 60s linear infinite" }}>
              <circle cx="470" cy="120" r="84" fill="none" stroke="#ffd27a" strokeOpacity=".35" strokeDasharray="3 9" strokeWidth="1.5" />
              <circle cx="470" cy="36" r="4.5" fill="#ffd27a" />
            </g>
            <g style={{ transformOrigin: "470px 120px", animation: "spin-slow 90s linear infinite reverse" }}>
              <circle cx="470" cy="120" r="108" fill="none" stroke="#fff" strokeOpacity=".16" strokeDasharray="2 12" strokeWidth="1.5" />
              <circle cx="578" cy="120" r="3.5" fill="#fff" fillOpacity=".7" />
            </g>
            <g style={{ transformOrigin: "470px 120px", animation: "spin-slow 40s linear infinite" }}>
              {Array.from({ length: 16 }).map((_, i) => (
                <line key={i} x1="470" y1="40" x2="470" y2="12" stroke="#ffd27a" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 22.5} 470 120)`} style={{ animation: `ray 3s ease-in-out ${i * 0.15}s infinite` }} />
              ))}
            </g>
            <circle cx="470" cy="120" r="52" fill="url(#sun)" style={{ transformOrigin: "470px 120px", animation: "breathe 4s ease-in-out infinite" }} />
          </motion.g>
        </motion.g>

        <motion.g style={arr}>
          <g transform="translate(30 210)">
            <motion.path d="M0 270 H540" stroke="#4f78bd" strokeOpacity=".5" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, delay: 0.4 + d0 }} />
            {panels.map((p, i) => {
              const { x, y, d } = shape(p);
              return (
                <motion.g key={i} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 + d0 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}>
                  <path d={d} fill="url(#hp)" stroke="#9fc0f0" strokeOpacity=".5" />
                  <path d={`M${x + 8} ${y + 31} H${x + 110} M${x + 40} ${y + 62} L${x + 54} ${y} M${x + 70} ${y + 62} L${x + 82} ${y}`} stroke="#9fc0f0" strokeOpacity=".35" fill="none" />
                  <path d={d} fill="url(#hg)" />
                </motion.g>
              );
            })}
            <g clipPath="url(#panelsClip)"><rect x="-140" y="0" width="90" height="340" fill="url(#glint)" style={{ animation: "glint 5.5s ease-in-out infinite", animationDelay: "calc(var(--intro-delay) + 2.4s)" }} /></g>
          </g>
        </motion.g>
      </svg>

      {[
        { t: "Panels", s: "Mono PERC modules", c: "left-[-2%] top-[34%]", d: 0 },
        { t: "Inverters", s: "Hybrid & on-grid", c: "right-[0%] bottom-[8%]", d: 1.2 },
        { t: "Batteries", s: "LiFePO4 storage", c: "left-[12%] bottom-[2%]", d: 2.2 },
      ].map((b) => (
        <motion.div key={b.t} style={chips} className={`absolute ${b.c}`}>
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2 + d0 + b.d * 0.15, duration: 0.6 }}>
            <div className="glass float-y rounded-2xl px-4 py-3 text-white shadow-2xl" style={{ animationDelay: `${b.d}s` }}>
              <p className="font-display text-sm font-bold">{b.t}</p><p className="text-xs text-white/70">{b.s}</p>
            </div>
          </motion.div>
        </motion.div>
      ))}
    </motion.div>
  );
}
