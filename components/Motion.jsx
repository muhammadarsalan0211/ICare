"use client";
import { useEffect, useRef } from "react";
import { motion, useInView, useMotionValue, useSpring, useScroll, useTransform } from "motion/react";

const ease = [0.22, 1, 0.36, 1];

// First-visit intro overlay lasts ~1.7s; hero animations wait for it (see components/Intro.jsx + layout script).
export function introDelay() {
  return typeof document !== "undefined" && document.documentElement.dataset.intro !== "skip" ? 1.7 : 0;
}

// Fade/slide in when scrolled into view (once). `intro` delays it until the first-visit intro has finished.
export function Reveal({ children, delay = 0, y = 28, x = 0, scale = 1, intro = false, className = "", as = "div" }) {
  const M = motion[as] || motion.div;
  const d = delay + (intro ? introDelay() : 0);
  return (
    <M className={className} initial={{ opacity: 0, y, x, scale }} whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }} transition={{ duration: 0.8, delay: d, ease }}>{children}</M>
  );
}

// Staggered children: wrap items in <Item>.
export function Stagger({ children, className = "", gap = 0.08, as = "div" }) {
  const M = motion[as] || motion.div;
  return (
    <M className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}>{children}</M>
  );
}
export function Item({ children, className = "", as = "div" }) {
  const M = motion[as] || motion.div;
  return <M className={className} variants={{ hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } }}>{children}</M>;
}

// Word-by-word headline reveal on load (waits for the intro on first visit).
export function SplitWords({ text, className = "", delay = 0 }) {
  const d = delay + introDelay();
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom">
          <motion.span className="inline-block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: d + i * 0.07, ease }}>{w}&nbsp;</motion.span>
        </span>
      ))}
    </span>
  );
}

// Section heading whose words rise out of a mask when it scrolls into view.
export function RevealHeading({ as = "h2", text, className = "", em = "", emClass = "text-accent-700" }) {
  const H = motion[as] || motion.h2;
  const hot = em ? em.split(" ") : [];
  return (
    <H className={className} aria-label={text} initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom">
          <motion.span className={`inline-block ${hot.includes(w) ? emClass : ""}`} variants={{ hidden: { y: "115%" }, show: { y: 0, transition: { duration: 0.8, ease } } }}>{w}&nbsp;</motion.span>
        </span>
      ))}
    </H>
  );
}

// Number that counts up when visible.
export function Counter({ to, suffix = "", className = "" }) {
  const ref = useRef(null);
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration: 1800, bounce: 0 });
  const inView = useInView(ref, { once: true });
  useEffect(() => { if (inView) mv.set(to); }, [inView, to, mv]);
  useEffect(() => spring.on("change", (v) => { if (ref.current) ref.current.textContent = Math.round(v).toLocaleString("en-US") + suffix; }), [spring, suffix]);
  return <span ref={ref} className={className}>0{suffix}</span>;
}

// Gentle parallax for decorative layers.
export function Parallax({ children, speed = 60, className = "" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed]);
  return <motion.div ref={ref} style={{ y }} className={className}>{children}</motion.div>;
}

// Card that tilts toward the cursor.
export function Tilt({ children, className = "" }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(60rem) rotateX(${-y * 6}deg) rotateY(${x * 8}deg) translateZ(0)`;
  };
  const leave = () => { ref.current.style.transform = ""; };
  return <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`transition-transform duration-300 ease-out will-change-transform ${className}`}>{children}</div>;
}

// Button wrapper that is gently pulled toward the cursor (desktop pointers only).
export function Magnetic({ children, strength = 0.3, className = "" }) {
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 18, mass: 0.4 });
  const move = (e) => {
    if (e.pointerType === "touch") return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const leave = () => { x.set(0); y.set(0); };
  return <motion.div ref={ref} style={{ x, y }} onPointerMove={move} onPointerLeave={leave} className={`inline-block ${className}`}>{children}</motion.div>;
}

// Card with a soft light that follows the cursor (the glow is drawn by .spot in globals.css).
export function Spotlight({ children, className = "" }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    ref.current.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  return <div ref={ref} onPointerMove={move} className={`spot ${className}`}>{children}</div>;
}

// Soft amber light that trails the cursor inside its (relative) parent; decorative only.
export function CursorGlow() {
  const ref = useRef(null);
  const x = useSpring(useMotionValue(50), { stiffness: 60, damping: 20 });
  const y = useSpring(useMotionValue(30), { stiffness: 60, damping: 20 });
  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const move = (e) => {
      const r = parent.getBoundingClientRect();
      x.set(((e.clientX - r.left) / r.width) * 100);
      y.set(((e.clientY - r.top) / r.height) * 100);
    };
    parent.addEventListener("pointermove", move);
    return () => parent.removeEventListener("pointermove", move);
  }, [x, y]);
  const bg = useTransform([x, y], ([a, b]) => `radial-gradient(28rem 28rem at ${a}% ${b}%, rgb(245 167 18 / 0.16), transparent 70%)`);
  return <motion.div ref={ref} aria-hidden style={{ background: bg }} className="pointer-events-none absolute inset-0 -z-10" />;
}
