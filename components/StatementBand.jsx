"use client";
import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";

function Word({ w, i, n, progress, hot }) {
  const opacity = useTransform(progress, [i / n, Math.min(1, (i + 1.6) / n)], [0.16, 1]);
  return <motion.span style={{ opacity }} className={`inline-block motion-reduce:!opacity-100 ${hot ? "text-accent-700" : ""}`}>{w}&nbsp;</motion.span>;
}

// One huge sentence whose words light up as it scrolls through the viewport. The "dawn sheet" that rises over the hero.
export default function StatementBand({ text, hot = [] }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const words = text.split(" ");
  return (
    <section className="relative z-10 -mt-10 rounded-t-[2.5rem] bg-cream pb-24 pt-24 lg:-mt-14 lg:rounded-t-[3.5rem] lg:pb-32 lg:pt-32">
      <div className="container-x">
        <p className="eyebrow">Why iCare</p>
        <p ref={ref} aria-label={text} className="max-w-[24ch] text-balance font-display text-[clamp(2.3rem,1.1rem+5vw,4.2rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-navy xl:max-w-[26ch] xl:text-[4.6rem]">
          {words.map((w, i) => <Word key={i} w={w} i={i} n={words.length} progress={scrollYProgress} hot={hot.includes(w.replace(/[.,]/g, ""))} />)}
        </p>
        <div className="mt-12 flex flex-wrap gap-x-10 gap-y-4 text-base font-semibold">
          <Link href="/shop" className="link-u text-navy">Browse the catalogue →</Link>
          <Link href="/quote/new" className="link-u text-navy">Request a quotation →</Link>
          <Link href="/builder" className="link-u text-navy">Size your system →</Link>
        </div>
      </div>
    </section>
  );
}
