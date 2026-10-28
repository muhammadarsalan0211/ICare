"use client";
import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";

// One step; lights up (navy badge, amber number, full opacity) as the scroll-driven line reaches it.
function Step({ i, n, title, text, progress }) {
  const at = n === 1 ? 0 : (i / (n - 1)) * 0.85;
  const lit = useTransform(progress, [at - 0.12, at], [0, 1]);
  const opacity = useTransform(lit, [0, 1], [0.4, 1]);
  const scale = useTransform(lit, [0, 1], [0.9, 1]);
  const bg = useTransform(lit, [0, 1], ["#dfe4ee", "#11284c"]);
  const fg = useTransform(lit, [0, 1], ["#8a93a6", "#f5a712"]);
  return (
    <motion.li style={{ opacity }} className="relative">
      <motion.div style={{ background: bg, color: fg, scale }} className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl font-display text-lg font-extrabold shadow-[0_1rem_2rem_-0.75rem_rgb(17_40_76/0.8)]">0{i + 1}</motion.div>
      <h3 className="mt-5 font-display text-lg font-bold text-navy">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
    </motion.li>
  );
}

// Timeline whose line fills as the section scrolls through the viewport.
export default function HowItWorks({ steps }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.4 });
  const width = useTransform(progress, [0, 0.85], ["0%", "100%"]);
  return (
    <div ref={ref} className="relative mt-14">
      <div className="absolute left-0 right-0 top-7 hidden h-px bg-navy/15 lg:block" />
      <motion.div style={{ width }} className="absolute left-0 top-7 hidden h-0.5 rounded-full bg-gradient-to-r from-navy via-navy-700 to-accent lg:block" />
      <ol className="relative grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        {steps.map(([t, d], i) => <Step key={t} i={i} n={steps.length} title={t} text={d} progress={progress} />)}
      </ol>
    </div>
  );
}
