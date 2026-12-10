"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate, useMotionValue } from "motion/react";
import { estimate, DEFAULT_ASSUMPTIONS } from "@/lib/sizing.js";
import { Reveal, Magnetic } from "./Motion.jsx";

const MIN = 5000, MAX = 250000;
const MAX_KW = estimate({ bill: MAX }).actualKw;
const fmt = new Intl.NumberFormat("en-US");

// A number that eases to its new value instead of jumping.
function Tween({ value, format }) {
  const ref = useRef(null);
  const mv = useMotionValue(value);
  useEffect(() => { const c = animate(mv, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1] }); return () => c.stop(); }, [value, mv]);
  useEffect(() => mv.on("change", (v) => { if (ref.current) ref.current.textContent = format(v); }), [mv, format]);
  return <span ref={ref}>{format(value)}</span>;
}
const f1 = (v) => v.toFixed(1), f0 = (v) => String(Math.round(v)), froof = (v) => `≈ ${Math.round(v)}`, fk = (v) => fmt.format(Math.round(v));

// "Instrument bar" at the bottom edge of the hero: a live, indicative system-size estimate from the monthly bill.
// Uses lib/sizing.js (same maths and visible assumptions as /builder) and deep-links the bill into the builder.
// Moving the slider also drives --hero-load, which brightens the sun glow in components/SiteBackdrop.jsx.
export default function HeroCalculator() {
  const [bill, setBill] = useState(DEFAULT_ASSUMPTIONS.bill);
  const r = estimate({ bill });
  const load = (bill - MIN) / (MAX - MIN);
  const fill = `${load * 100}%`;

  useEffect(() => {
    document.documentElement.style.setProperty("--hero-load", load.toFixed(3));
    return () => document.documentElement.style.removeProperty("--hero-load");
  }, [load]);

  return (
    <Reveal y={36} delay={1} intro className="w-full">
      <div className="rounded-[1.9rem] bg-gradient-to-b from-white/40 via-white/10 to-accent/55 p-px shadow-[0_2.5rem_5rem_-1.5rem_rgb(0,0,0,0.85),0_0_4rem_-1rem_rgb(245,167,18,0.35)]">
        <div className="relative overflow-hidden rounded-[calc(1.9rem-1px)] bg-night/90 p-4 sm:p-5 lg:p-6">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-40 w-3/4 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" aria-hidden />
          <div className="relative grid items-end gap-5 lg:grid-cols-[1fr_auto] lg:gap-10">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 sm:whitespace-nowrap">
                <label htmlFor="hero-bill" className="text-xs font-bold uppercase tracking-[0.18em] text-accent-300">Estimate your system</label>
                <output htmlFor="hero-bill" className="font-display text-lg font-bold text-white">PKR {fmt.format(bill)}<span className="text-sm font-medium text-mist"> / month</span></output>
              </div>
              <input id="hero-bill" type="range" min={MIN} max={MAX} step={1000} value={bill} onChange={(e) => setBill(Number(e.target.value))} className="range mt-4" style={{ "--fill": fill }} aria-label="Average monthly electricity bill in PKR" />
              <div className="mt-2 flex justify-between text-[0.7rem] text-[#8e9bb8]"><span>PKR {fmt.format(MIN)}</span><span>PKR {fmt.format(MAX)}</span></div>
            </div>
            <Magnetic className="w-full lg:w-auto"><Link href={`/builder?bill=${bill}`} className="btn-accent w-full !px-8 !py-4">Refine in the builder <span aria-hidden>→</span></Link></Magnetic>
          </div>

          <dl className="relative mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-4" aria-live="polite">
            <div className="col-span-2 bg-night/80 px-4 py-3 sm:col-span-1">
              <dd className="whitespace-nowrap font-display font-extrabold leading-none tracking-tight"><span className="text-[2.2rem] text-accent drop-shadow-[0_0_1.2rem_rgb(245,167,18,0.5)]"><Tween value={r.actualKw} format={f1} /></span> <span className="text-sm font-semibold text-mist">kW</span></dd>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10" aria-hidden><div className="h-full rounded-full bg-gradient-to-r from-accent-300 to-accent transition-[width] duration-500" style={{ width: `${Math.max(4, Math.min(100, (r.actualKw / MAX_KW) * 100))}%` }} /></div>
              <dt className="mt-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-mist">Array size</dt>
            </div>
            {[
              [<Tween key="p" value={r.panels} format={f0} />, `× ${DEFAULT_ASSUMPTIONS.panelW} W`, "Panels"],
              [<Tween key="r" value={r.roof} format={froof} />, "m²", "Roof area"],
              [<Tween key="m" value={r.monthlyKwh} format={fk} />, "kWh", "Monthly use"],
            ].map(([v, u, l], i) => (
              <div key={l} className={`bg-night/80 px-4 py-3 ${i === 2 ? "col-span-2 sm:col-span-1" : ""}`}>
                <dd className="whitespace-nowrap font-display font-extrabold leading-none tracking-tight text-white"><span className="text-[2.2rem]">{v}</span> <span className="text-sm font-semibold text-mist">{u}</span></dd>
                <dt className="mt-[1.1rem] text-xs font-semibold uppercase tracking-[0.14em] text-mist">{l}</dt>
              </div>
            ))}
          </dl>

          <p className="relative mt-4 text-xs text-mist">Indicative only: assumes PKR {DEFAULT_ASSUMPTIONS.tariff}/kWh, {DEFAULT_ASSUMPTIONS.sun} peak sun hours and {DEFAULT_ASSUMPTIONS.pr}% performance. Our engineers confirm every design.</p>
        </div>
      </div>
    </Reveal>
  );
}
