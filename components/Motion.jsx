"use client";
import { useEffect, useRef } from "react";
import { motion, useInView, useMotionValue, useSpring, useScroll, useTransform } from "motion/react";

const ease = [0.22, 1, 0.36, 1];

// Fade/slide in when scrolled into view (once).
export function Reveal({ children, delay = 0, y = 28, x = 0, className = "", as = "div" }) {
  const M = motion[as] || motion.div;
  return (
    <M className={className} initial={{ opacity: 0, y, x }} whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }} transition={{ duration: 0.8, delay, ease }}>{children}</M>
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

// Word-by-word headline reveal on load.
export function SplitWords({ text, className = "", delay = 0 }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom">
          <motion.span className="inline-block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: delay + i * 0.07, ease }}>{w}&nbsp;</motion.span>
        </span>
      ))}
    </span>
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
