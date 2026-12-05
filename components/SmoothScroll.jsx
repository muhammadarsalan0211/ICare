"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { useScroll, useSpring, motion } from "motion/react";

// Inertial smooth scrolling plus a thin reading-progress bar.
// Smooth scrolling must never cost responsiveness, so it switches itself off (native scrolling) when:
//  - the user prefers reduced motion, or the device reports few CPU cores / little memory;
//  - or it is running but frames are being dropped while scrolling (checked live, see below).
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4) return;
    const lenis = new Lenis({ duration: 0.85, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: true });
    let raf, last = performance.now(), frames = 0, slow = 0, stopped = false;
    const stop = () => { stopped = true; cancelAnimationFrame(raf); lenis.destroy(); };
    const loop = (t) => {
      lenis.raf(t);
      // While Lenis is animating a scroll, count frames longer than ~30 ms. If a quarter of the last 40 are slow, give up.
      const dt = t - last; last = t;
      if (lenis.isScrolling && dt < 500) {
        frames++; if (dt > 30) slow++;
        if (frames >= 40) { if (slow / frames > 0.25) { stop(); return; } frames = 0; slow = 0; }
      }
      if (!stopped) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { if (!stopped) stop(); };
  }, []);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-accent to-accent-300" />;
}
