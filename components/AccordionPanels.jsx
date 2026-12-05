"use client";
import Link from "next/link";
import { useState } from "react";

// Three tall panels; the active one widens on hover/focus (desktop). On small screens all panels are stacked and open.
// Backgrounds are CSS light scenes (dawn, noon, dusk), not photographs.
const SCENES = [
  "radial-gradient(70% 55% at 75% 100%, #ffb83d, transparent 70%), linear-gradient(180deg,#1b2a52,#4a3350 62%,#a2552b)",
  "radial-gradient(55% 45% at 78% 8%, #ffe9b3, transparent 62%), linear-gradient(180deg,#2f66b0,#173365)",
  "radial-gradient(70% 50% at 22% 100%, #ff7a1a, transparent 72%), linear-gradient(180deg,#0b1226,#1a2547 68%,#5a2f3a)",
];

export default function AccordionPanels({ items }) {
  const [on, setOn] = useState(0);
  return (
    <div className="mt-14 flex flex-col gap-3 lg:h-[34rem] lg:flex-row" onMouseLeave={() => setOn(0)}>
      {items.map(([title, href, text, icon], i) => {
        const open = on === i;
        return (
          <Link key={title} href={href} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} aria-label={`${title}: ${text}`}
            className={`group relative isolate flex min-h-[20rem] flex-col justify-end overflow-hidden rounded-[1.75rem] p-7 text-white transition-[flex] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-0 lg:p-9 ${open ? "lg:flex-[3.4]" : "lg:flex-1"}`} style={{ background: SCENES[i % 3] }}>
            <div className="grid-lines absolute inset-0 -z-10 opacity-40" aria-hidden />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth=".5" strokeLinecap="round" strokeLinejoin="round" className={`absolute -right-6 -top-6 -z-10 h-72 w-72 text-white/25 transition-transform duration-700 ${open ? "lg:scale-110" : ""}`} aria-hidden><path d={icon} /></svg>
            <span className="numeral outline-text absolute left-7 top-6 !text-[4.5rem] [--stroke:rgb(255_255_255/0.7)] lg:left-9 lg:top-8" aria-hidden>0{i + 1}</span>
            <div className="relative">
              <h3 className={`font-display text-3xl font-extrabold tracking-tight lg:whitespace-nowrap ${open ? "" : "lg:[writing-mode:vertical-rl]"}`}>{title}</h3>
              <div className={`grid transition-[grid-template-rows,opacity] duration-700 ${open ? "lg:grid-rows-[1fr] lg:opacity-100" : "lg:grid-rows-[0fr] lg:opacity-0"}`}>
                <div className="overflow-hidden">
                  <p className="mt-3 max-w-sm text-lg text-white/85">{text}</p>
                  <span className="mt-6 inline-flex items-center gap-2 font-semibold text-accent-300">Explore <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-2">→</span></span>
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
