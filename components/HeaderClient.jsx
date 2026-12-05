"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useBaskets } from "./CartProvider.jsx";

const ease = [0.22, 1, 0.36, 1];

const Icon = ({ d, className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden><path d={d} /></svg>
);

export function BasketLinks() {
  const { cart, quote, ready } = useBaskets();
  const c = ready ? cart.reduce((s, i) => s + i.qty, 0) : 0;
  const q = ready ? quote.reduce((s, i) => s + i.qty, 0) : 0;
  const pill = "absolute -right-1 -top-1 inline-flex min-w-[1.15rem] items-center justify-center rounded-full bg-accent px-1 text-[0.65rem] font-extrabold leading-[1.15rem] text-navy-900";
  const btn = "relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[color:var(--hdr-fg)] transition hover:bg-[var(--hdr-hover)]";
  return (
    <>
      <Link href="/quote" className={`${btn} !hidden sm:!inline-flex`} aria-label={`Quote list, ${q} items`} title="Quote list">
        <Icon d="M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6" />{q > 0 && <span className={pill}>{q}</span>}
      </Link>
      <Link href="/cart" className={btn} aria-label={`Cart, ${c} items`} title="Cart">
        <Icon d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.7a1 1 0 0 0 1-.8L20 8H6M10 20.5h.01M17 20.5h.01" />{c > 0 && <span className={pill}>{c}</span>}
      </Link>
    </>
  );
}

// Full-width bar with a FIXED height. Scrolling only toggles a shadow (via a data attribute, no re-render
// and no layout change), so nothing can shift or flicker while scrolling in either direction.
export function HeaderFrame({ children }) {
  const ref = useRef(null);
  const over = usePathname() === "/"; // the home hero slides under a transparent header
  useEffect(() => {
    let on = false;
    const onScroll = () => {
      const next = window.scrollY > 8;
      if (next !== on && ref.current) { on = next; ref.current.dataset.scrolled = String(next); }
    };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header ref={ref} data-scrolled="false" data-over={over} className="hdr sticky top-0 z-50 border-b border-line bg-cream transition-[box-shadow,background-color,border-color] duration-300 data-[scrolled=true]:shadow-[0_0.75rem_2rem_-1.25rem_rgb(10_24_48/0.45)]">
      {children}
    </header>
  );
}

// Sliding highlight that glides between nav items (shared layout animation).
function Pill() {
  return <motion.span layoutId="navpill" aria-hidden className="absolute inset-0 -z-10 rounded-full bg-[var(--hdr-hover)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />;
}

export function DesktopNav({ categories, links, solutions }) {
  const [hover, setHover] = useState(null);
  const [open, setOpen] = useState(null);
  const timer = useRef(null);
  const hold = (k) => { clearTimeout(timer.current); setOpen(k); };
  const release = () => { timer.current = setTimeout(() => setOpen(null), 140); };
  const item = "relative whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-[color:var(--hdr-fg)]";

  return (
    <nav aria-label="Main" onMouseLeave={() => setHover(null)} className="hidden items-center gap-0.5 xl:flex" onClick={(e) => e.target.closest("a") && setOpen(null)} onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
      {[["shop", "Shop", "/shop"], ["solutions", "Solutions", null]].map(([k, label, href]) => (
        <div key={k} onMouseEnter={() => { hold(k); setHover(k); }} onMouseLeave={release} className="relative">
          <button type="button" aria-expanded={open === k} aria-haspopup="true" className={`${item} inline-flex items-center gap-1`} onClick={() => setOpen(open === k ? null : k)} onFocus={() => hold(k)}>
            {hover === k && <Pill />}{label}<svg viewBox="0 0 12 12" className={`h-3 w-3 transition-transform ${open === k ? "rotate-180" : ""}`} aria-hidden><path d="M2 4.5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
          <AnimatePresence>
            {open === k && (
              <motion.div initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.22, ease }}
                className={`absolute left-0 top-full z-50 pt-3 ${k === "shop" ? "w-[44rem]" : "w-[26rem]"}`}>
                <div className="rounded-2xl border border-line bg-white p-3 shadow-[var(--shadow-lift)]">
                  {k === "shop" ? (
                    <div className="grid grid-cols-2 gap-1.5">
                      {categories.map((c) => (
                        <Link key={c.slug} href={`/shop?category=${c.slug}`} className="group rounded-xl p-3 transition hover:bg-surface">
                          <span className="block font-display text-sm font-bold text-navy group-hover:text-navy-700">{c.name}<span aria-hidden className="ml-1 inline-block translate-x-0 text-accent-700 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100">→</span></span>
                          <span className="mt-0.5 block text-xs leading-snug text-muted">{c.blurb}</span>
                        </Link>
                      ))}
                      <Link href="/shop" className="col-span-2 mt-1 flex items-center justify-between rounded-xl bg-navy px-4 py-3 text-sm font-semibold text-white transition hover:bg-navy-700">Browse the full catalogue <span aria-hidden>→</span></Link>
                    </div>
                  ) : (
                    <ul className="grid gap-1">
                      {solutions.map((s) => (
                        <li key={s.href}><Link href={s.href} className="group block rounded-xl p-3 transition hover:bg-surface"><span className="font-display text-sm font-bold text-navy">{s.label}</span><span className="mt-0.5 block text-xs text-muted">{s.blurb}</span></Link></li>
                      ))}
                    </ul>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
      {links.map((l) => <Link key={l.href} href={l.href} onMouseEnter={() => setHover(l.href)} className={item}>{hover === l.href && <Pill />}{l.label}</Link>)}
    </nav>
  );
}

export function MobileMenu({ categories, solutions, links }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle("lenis-stopped", open); return () => document.documentElement.classList.remove("lenis-stopped"); }, [open]);
  const groups = [
    ["Shop", [["All products", "/shop"], ...categories.map((c) => [c.name, `/shop?category=${c.slug}`])]],
    ["Solutions", solutions.map((s) => [s.label, s.href])],
    ["Explore", links.map((l) => [l.label, l.href])],
  ];
  return (
    <div className="xl:hidden">
      <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[color:var(--hdr-fg)] hover:bg-[var(--hdr-hover)]" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
        <Icon d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} className="h-6 w-6" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-nav" aria-label="Mobile" onClick={(e) => e.target.closest("a") && setOpen(false)} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }}
            className="absolute inset-x-0 top-full z-40 h-[calc(100dvh-var(--hdr-h))] border-t border-line overflow-y-auto overscroll-contain bg-white">
            <div className="container-x space-y-6 py-6">
              {groups.map(([h, items], gi) => (
                <div key={h}>
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-accent-700">{h}</p>
                  <ul className="grid gap-0.5">
                    {items.map(([t, href], i) => (
                      <motion.li key={t} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * (gi * 3 + i), duration: 0.35, ease }}>
                        <Link href={href} className="block rounded-xl px-3 py-3 font-display text-lg font-semibold text-navy hover:bg-surface">{t}</Link>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              ))}
              <Link href="/quote/new" className="btn-accent w-full">Request a quotation</Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
