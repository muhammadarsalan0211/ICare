"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";

const ease = [0.22, 1, 0.36, 1];
const S = { fill: "none", stroke: "#ffd27a", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" };
const GLASS = "rgb(63 105 184 / 0.38)";

// Four original vector scenes, one per step: choose, request or buy, quotation, delivered and running.
function Scenes({ active }) {
  const g = (i) => ({ style: { opacity: active === i ? 1 : 0, transform: active === i ? "none" : "translateY(1.5rem) scale(0.97)", transition: "opacity 0.7s, transform 0.9s cubic-bezier(0.22,1,0.36,1)", transformOrigin: "320px 300px" } });
  return (
    <>
      {/* 01 Choose: a panel, an inverter and a battery */}
      <g {...g(0)}>
        <path d="M70 330L120 230H250L200 330Z" {...S} fill={GLASS} /><path d="M97 290H225M133 330L165 230M167 330L205 230" {...S} strokeWidth="1.5" opacity=".6" />
        <rect x="290" y="240" width="110" height="90" rx="14" {...S} fill="rgb(255 255 255 / .05)" /><rect x="310" y="258" width="70" height="26" rx="6" {...S} strokeWidth="1.5" /><circle cx="318" cy="306" r="4" fill="#ffd27a" /><circle cx="336" cy="306" r="4" fill="#ffd27a" opacity=".4" />
        <rect x="440" y="225" width="110" height="105" rx="14" {...S} fill="rgb(255 255 255 / .05)" /><rect x="480" y="210" width="30" height="15" rx="4" {...S} /><path d="M462 255H528M462 275H528M462 295H510" {...S} strokeWidth="6" opacity=".75" />
      </g>
      {/* 02 Request or buy: a basket with items */}
      <g {...g(1)}>
        <path d="M105 190H150L190 330H430L470 230H165" {...S} /><circle cx="215" cy="372" r="19" {...S} /><circle cx="405" cy="372" r="19" {...S} />
        <path d="M225 300L255 238H320L290 300Z" {...S} fill={GLASS} strokeWidth="2" /><rect x="335" y="248" width="62" height="52" rx="9" {...S} strokeWidth="2" fill="rgb(255 255 255 / .05)" /><rect x="408" y="262" width="40" height="38" rx="8" {...S} strokeWidth="2" />
      </g>
      {/* 03 Get your quotation: an itemised document */}
      <g {...g(2)}>
        <rect x="200" y="100" width="240" height="300" rx="18" {...S} fill="rgb(255 255 255 / .05)" />
        <rect x="230" y="132" width="96" height="14" rx="7" fill="#ffd27a" />
        {[190, 222, 254, 286].map((y) => <g key={y}><path d={`M230 ${y}H340`} {...S} strokeWidth="5" opacity=".55" /><path d={`M382 ${y}H410`} {...S} strokeWidth="5" opacity=".55" /></g>)}
        <path d="M230 330H410" {...S} strokeWidth="2" /><path d="M230 358H340" {...S} strokeWidth="7" />
        <circle cx="402" cy="372" r="30" fill="#060e20" {...S} /><path d="M388 372l10 10 18-20" {...S} strokeWidth="4" />
      </g>
      {/* 04 Order and delivery: a home running on its own array */}
      <g {...g(3)}>
        <path d="M150 400H490" {...S} strokeWidth="2" opacity=".5" />
        <path d="M190 282V400H450V282" {...S} fill="rgb(255 255 255 / .04)" /><path d="M165 292L320 176L475 292" {...S} />
        <g transform="translate(320 176) rotate(37)">{[22, 72, 122].map((x) => <rect key={x} x={x} y="-30" width="44" height="24" rx="3" {...S} strokeWidth="2" fill={GLASS} />)}</g>
        <rect x="222" y="318" width="40" height="36" rx="5" fill="#ffd27a" opacity=".85" /><rect x="378" y="318" width="40" height="36" rx="5" fill="#ffd27a" opacity=".5" /><rect x="298" y="340" width="44" height="60" rx="5" {...S} strokeWidth="2" />
        <path d="M424 244C430 288 372 300 340 332" {...S} strokeWidth="2.5" strokeDasharray="6 8" style={{ animation: "dash 1.2s linear infinite" }} />
      </g>
    </>
  );
}

function Rail({ i, progress }) {
  const fill = useTransform(progress, [i / 4, (i + 1) / 4], [0, 1]);
  return <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/15"><motion.div style={{ scaleX: fill }} className="h-full origin-left rounded-full bg-accent" /></div>;
}

// Scroll-pinned story. Scrolling moves the light (the sun travels across the sky) and swaps the four scenes and captions.
// With reduced motion (CSS media query, so server and client markup match) a plain, unpinned list is shown instead.
export default function PinnedStory({ steps }) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 30, mass: 0.3 });
  useMotionValueEvent(p, "change", (v) => setActive(Math.max(0, Math.min(steps.length - 1, Math.floor(v * steps.length * 0.999)))));
  const sunX = useTransform(p, [0, 1], [90, 550]);
  const sunY = useTransform(p, [0, 0.5, 1], [150, 70, 130]);
  const [title, text] = steps[active];

  const heading = (
    <div>
      <p className="eyebrow !text-accent">How it works</p>
      <h2 className="h-section max-w-xl !text-white">From sun to <span className="text-accent">socket</span>, in four clear steps</h2>
    </div>
  );

  const still = (
      <section className="hidden bg-night/[0.74] py-24 text-white motion-reduce:block">
        <div className="container-x">{heading}
          <ol className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {steps.map(([t, d], i) => <li key={t} className="border-t border-white/15 pt-6"><span className="numeral outline-text block [--stroke:var(--accent)]">0{i + 1}</span><h3 className="mt-4 font-display text-xl font-bold">{t}</h3><p className="mt-2 text-mist">{d}</p></li>)}
          </ol>
        </div>
      </section>
  );

  return (
    <>
    {still}
    <section ref={ref} className="relative h-[380svh] bg-night/[0.6] text-white motion-reduce:hidden" aria-label="How it works">
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden pt-[var(--hdr-h)]">
        <div className="absolute inset-0 bg-[radial-gradient(55rem_32rem_at_70%_30%,rgb(245_167_18/0.14),transparent_70%),radial-gradient(40rem_28rem_at_0%_100%,rgb(27_58_107/0.5),transparent_70%)]" aria-hidden />
        <div className="grid-lines absolute inset-0 opacity-50" aria-hidden />
        <div className="container-x relative grid flex-1 items-center gap-6 py-6 lg:grid-cols-2 lg:gap-14">
          <div className="order-2 lg:order-1">
            <div className="hidden lg:block">{heading}</div>
            <p className="eyebrow !mb-0 !text-accent lg:hidden">How it works</p>
            <div className="mt-2 min-h-[11rem] lg:mt-12 lg:min-h-[15rem]">
              <AnimatePresence mode="wait">
                <motion.div key={active} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.45, ease }}>
                  <span className="numeral outline-text block !text-[clamp(4rem,2rem+8vw,6.5rem)] [--stroke:var(--accent)] xl:!text-[7rem]" aria-hidden>0{active + 1}</span>
                  <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{title}</h3>
                  <p className="mt-3 max-w-md text-lg leading-relaxed text-mist">{text}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-6 flex gap-2 lg:mt-8" aria-hidden>{steps.map((_, i) => <Rail key={i} i={i} progress={p} />)}</div>
            <p className="sr-only" aria-live="polite">Step {active + 1} of {steps.length}: {title}</p>
          </div>

          <div className="order-1 mx-auto w-full max-w-[34rem] lg:order-2 lg:max-w-none">
            <div className="rounded-[2rem] border border-white/12 bg-white/[0.04] p-3 shadow-[0_2rem_4rem_-1.5rem_rgb(0,0,0,0.7)] sm:p-5">
              <svg viewBox="0 0 640 440" className="h-auto max-h-[38svh] w-full lg:max-h-[56svh]" role="img" aria-label={`Illustration for step ${active + 1}: ${title}`}>
                <defs><radialGradient id="stSun"><stop offset="0" stopColor="#fff3cf" /><stop offset=".5" stopColor="#ffc54d" /><stop offset="1" stopColor="#f5a712" /></radialGradient><radialGradient id="stGlow"><stop offset="0" stopColor="#ffd27a" stopOpacity=".55" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient></defs>
                <motion.g style={{ x: sunX, y: sunY }}><circle r="110" fill="url(#stGlow)" /><circle r="26" fill="url(#stSun)" /></motion.g>
                <Scenes active={active} />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
