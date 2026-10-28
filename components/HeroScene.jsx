"use client";
import { motion } from "motion/react";

// Decorative animated solar scene (original illustration, no real photography).
export default function HeroScene() {
  const panels = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) panels.push({ r, c });
  return (
    <div className="relative mx-auto aspect-[1/0.92] w-full max-w-[40rem]" aria-hidden>
      <div className="absolute -inset-8 rounded-full bg-accent/20 blur-3xl" />
      <svg viewBox="0 0 600 550" className="relative h-full w-full overflow-visible">
        <defs>
          <linearGradient id="hp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3a69b8" /><stop offset="1" stopColor="#0f2547" /></linearGradient>
          <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".6" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <radialGradient id="sun"><stop offset="0" stopColor="#fff3cf" /><stop offset=".45" stopColor="#ffc54d" /><stop offset="1" stopColor="#f5a712" /></radialGradient>
          <radialGradient id="glow"><stop offset="0" stopColor="#ffd27a" stopOpacity=".7" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient>
        </defs>

        <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, delay: 0.2 }} style={{ transformOrigin: "470px 120px" }}>
          <circle cx="470" cy="120" r="130" fill="url(#glow)" />
          <g style={{ transformOrigin: "470px 120px", animation: "spin-slow 40s linear infinite" }}>
            {Array.from({ length: 16 }).map((_, i) => (
              <line key={i} x1="470" y1="40" x2="470" y2="12" stroke="#ffd27a" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 22.5} 470 120)`} style={{ animation: `ray 3s ease-in-out ${i * 0.15}s infinite` }} />
            ))}
          </g>
          <circle cx="470" cy="120" r="52" fill="url(#sun)" />
        </motion.g>

        <g transform="translate(30 210)">
          <motion.path d="M0 270 H540" stroke="#4f78bd" strokeOpacity=".5" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, delay: 0.4 }} />
          {panels.map(({ r, c }, i) => {
            const x = 60 + c * 118 - r * 22, y = 40 + r * 70;
            return (
              <motion.g key={i} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}>
                <path d={`M${x} ${y + 62} L${x + 22} ${y} H${x + 120} L${x + 100} ${y + 62}Z`} fill="url(#hp)" stroke="#9fc0f0" strokeOpacity=".5" />
                <path d={`M${x + 8} ${y + 31} H${x + 110} M${x + 40} ${y + 62} L${x + 54} ${y} M${x + 70} ${y + 62} L${x + 82} ${y}`} stroke="#9fc0f0" strokeOpacity=".35" fill="none" />
                <path d={`M${x} ${y + 62} L${x + 22} ${y} H${x + 120} L${x + 100} ${y + 62}Z`} fill="url(#hg)" />
              </motion.g>
            );
          })}
        </g>
      </svg>

      {[
        { t: "Panels", s: "Mono PERC modules", c: "left-[-2%] top-[34%]", d: 0 },
        { t: "Inverters", s: "Hybrid & on-grid", c: "right-[0%] bottom-[8%]", d: 1.2 },
        { t: "Batteries", s: "LiFePO4 storage", c: "left-[12%] bottom-[2%]", d: 2.2 },
      ].map((b) => (
        <motion.div key={b.t} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2 + b.d * 0.15, duration: 0.6 }} className={`absolute ${b.c}`}>
          <div className="glass float-y rounded-2xl px-4 py-3 text-white shadow-2xl" style={{ animationDelay: `${b.d}s` }}>
            <p className="font-display text-sm font-bold">{b.t}</p><p className="text-xs text-white/70">{b.s}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
