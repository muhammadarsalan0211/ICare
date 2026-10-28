import Link from "next/link";
import { db } from "@/lib/db.js";
import { getShopCategories, getFeatured, getPackages } from "@/lib/catalog.js";
import ProductCard from "@/components/ProductCard.jsx";
import PackageCard from "@/components/PackageCard.jsx";
import ProductArt from "@/components/ProductArt.jsx";
import HeroScene from "@/components/HeroScene.jsx";
import { Reveal, Stagger, Item, SplitWords, Counter, Parallax, Tilt } from "@/components/Motion.jsx";

export const dynamic = "force-dynamic";

const solutions = [
  ["Residential", "/solutions/residential", "Rooftop systems sized for your home, with optional battery backup.", "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"],
  ["Commercial", "/solutions/commercial", "Shops, offices and institutions: lower daytime energy cost, added resilience.", "M4 21V7l8-4 8 4v14M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01M8 13h.01M16 13h.01"],
  ["Industrial", "/solutions/industrial", "Large plants specified through a structured RFQ with our engineers.", "M2 21V10l6 4V10l6 4V6h4l2 15zM7 17h.01M12 17h.01M17 17h.01"],
];
const steps = [
  ["Choose", "Browse panels, inverters and batteries, or size a system with the builder."],
  ["Request or buy", "Buy fixed-price items online, or add products to a quote request."],
  ["Get your quotation", "We send an itemised, dated PDF quotation you can accept, decline or revise."],
  ["Order & delivery", "Accept, pay by bank transfer or on delivery, and track your order."],
];
const perks = [
  ["Itemised PDF quotations", "Every line, total and validity date in a branded document, with revision history.", "M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6"],
  ["Server-checked pricing", "Prices and stock are re-verified when you order, never trusted from the browser.", "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4"],
  ["Specs exactly as supplied", "Product data is shown as entered by our catalogue team, with warranty terms.", "M4 5h16M4 12h16M4 19h10"],
  ["Pay your way", "Cash on delivery or bank transfer, with verification before dispatch.", "M3 7h18v10H3zM3 11h18M7 15h3"],
];

const Svg = ({ d, className = "h-6 w-6" }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden><path d={d} /></svg>;

export default function Home() {
  const cats = getShopCategories();
  const packages = getPackages().slice(0, 3);
  const featured = getFeatured(8);
  const counts = {
    products: db.prepare("SELECT COUNT(*) c FROM products WHERE active=1").get().c,
    brands: db.prepare("SELECT COUNT(*) c FROM brands").get().c,
    categories: cats.length,
  };
  const marquee = ["Solar panels", "Hybrid inverters", "Lithium batteries", "Mounting systems", "Complete packages", "Formal quotations", "Bulk pricing", "System sizing"];

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(70rem_40rem_at_80%_-10%,#1b3a6b,transparent),radial-gradient(50rem_30rem_at_-10%_110%,rgb(245_167_18/0.22),transparent)]" />
        <div className="grid-lines absolute inset-0 -z-10" />
        <div className="absolute -left-24 top-20 -z-10 h-72 w-72 rounded-full bg-accent/20 blur-3xl" style={{ animation: "drift 14s ease-in-out infinite" }} />
        <div className="container-x grid items-center gap-12 pb-20 pt-12 lg:grid-cols-[1.1fr_1fr] lg:pb-28 lg:pt-14">
          <div>
            <Reveal y={14}><span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-white/90"><span className="relative flex h-2 w-2"><span className="absolute inset-0 rounded-full bg-accent" style={{ animation: "pulse-ring 2s ease-out infinite" }} /><span className="relative h-2 w-2 rounded-full bg-accent" /></span>Solar equipment & quotations for Pakistan</span></Reveal>
            <h1 className="mt-6 text-balance font-display text-[clamp(2.4rem,1.3rem+3.4vw,4.4rem)] font-extrabold leading-[1.02] tracking-[-0.04em]">
              <SplitWords text="Power your future with" delay={0.1} />
              <span className="bg-gradient-to-r from-accent-300 via-accent to-accent-700 bg-clip-text text-transparent"><SplitWords text="dependable solar." delay={0.45} /></span>
            </h1>
            <Reveal delay={0.7}><p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">Buy panels, inverters and batteries online, or build a quote for your home, business or plant. Clear specifications, transparent pricing and formal quotations.</p></Reveal>
            <Reveal delay={0.85} className="mt-9 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-accent !px-8 !py-3.5">Explore products <span aria-hidden>→</span></Link>
              <Link href="/builder" className="btn-ghost-light !px-8 !py-3.5">Size my system</Link>
            </Reveal>
            <Reveal delay={1} className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-6">
              {[[counts.products, "Products"], [counts.categories, "Categories"], [counts.brands, "Brands"]].map(([n, l]) => (
                <div key={l}><p className="font-display text-3xl font-extrabold text-white"><Counter to={n} /></p><p className="text-xs uppercase tracking-widest text-white/55">{l}</p></div>
              ))}
            </Reveal>
          </div>
          <HeroScene />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
      </section>

      {/* MARQUEE */}
      <div className="marquee overflow-hidden border-b border-line bg-white py-5" aria-hidden>
        <div className="marquee-track flex gap-12">
          {[...marquee, ...marquee].map((t, i) => (
            <span key={i} className="flex items-center gap-12 font-display text-lg font-bold text-navy/70">{t}<span className="text-accent">✦</span></span>
          ))}
        </div>
      </div>

      {/* CATEGORIES BENTO */}
      <section className="container-x pt-24">
        <Reveal><p className="eyebrow">Catalogue</p><div className="flex flex-wrap items-end justify-between gap-4"><h2 className="h-section max-w-xl">Everything for a complete solar system</h2><Link href="/shop" className="link-u font-semibold text-navy">Browse all products →</Link></div></Reveal>
        <Stagger className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-6 lg:grid-rows-2">
          {cats.map((c, i) => (
            <Item key={c.slug} className={i === 0 ? "col-span-2 row-span-2 lg:col-span-2" : i === 1 ? "col-span-2 lg:col-span-2" : i < 4 ? "lg:col-span-1" : "col-span-2 lg:col-span-4"}>
              <Link href={`/shop?category=${c.slug}`} className="group relative flex h-full min-h-[11rem] flex-col justify-end overflow-hidden rounded-2xl border border-line bg-surface p-5 transition-all duration-500 hover:-translate-y-1 hover:border-navy/30 hover:shadow-[var(--shadow-lift)]">
                <ProductArt category={c.slug} className="absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-900/85 via-navy-900/20 to-transparent" />
                <div className="relative text-white"><h3 className="font-display text-lg font-bold">{c.name}</h3><p className="line-clamp-2 text-xs text-white/75 opacity-0 transition-opacity duration-300 group-hover:opacity-100">{c.blurb}</p></div>
              </Link>
            </Item>
          ))}
        </Stagger>
      </section>

      {/* FEATURED */}
      <section className="container-x pt-24">
        <Reveal><p className="eyebrow">Featured</p><div className="flex flex-wrap items-end justify-between gap-4"><h2 className="h-section">Popular right now</h2><Link href="/shop" className="link-u font-semibold text-navy">View all →</Link></div></Reveal>
        <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" gap={0.06}>
          {featured.map((p) => <Item key={p.id}><ProductCard p={p} /></Item>)}
        </Stagger>
      </section>

      {/* PACKAGES (separate from the shop catalogue) */}
      <section className="container-x pt-24">
        <Reveal><p className="eyebrow">Solar packages</p><div className="flex flex-wrap items-end justify-between gap-4"><h2 className="h-section max-w-xl">Complete systems, specified together</h2><Link href="/packages" className="link-u font-semibold text-navy">See all packages →</Link></div></Reveal>
        <Stagger className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {packages.map((p, i) => <Item key={p.id}><PackageCard p={p} featured={i === 0} /></Item>)}
        </Stagger>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative mt-24 overflow-hidden bg-surface py-24">
        <div className="container-x">
          <Reveal className="max-w-2xl"><p className="eyebrow">How it works</p><h2 className="h-section">From first look to delivered, in four clear steps</h2></Reveal>
          <Stagger className="relative mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-navy/25 to-transparent lg:block" />
            {steps.map(([t, d], i) => (
              <Item key={t} className="relative">
                <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-navy font-display text-lg font-extrabold text-accent shadow-[0_1rem_2rem_-0.75rem_rgb(17_40_76/0.8)]">0{i + 1}</div>
                <h3 className="mt-5 font-display text-lg font-bold text-navy">{t}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      {/* SOLUTIONS */}
      <section className="container-x pt-24">
        <Reveal className="max-w-2xl"><p className="eyebrow">Solutions</p><h2 className="h-section">Built around how you use energy</h2></Reveal>
        <Stagger className="mt-10 grid gap-5 md:grid-cols-3">
          {solutions.map(([t, h, d, icon]) => (
            <Item key={t}>
              <Tilt className="h-full">
                <Link href={h} className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-navy-700 to-ink p-8 text-white shadow-[var(--shadow-soft)]">
                  <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/20 blur-2xl transition-all duration-500 group-hover:scale-150" />
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-accent"><Svg d={icon} /></span>
                  <h3 className="relative mt-8 font-display text-2xl font-bold">{t}</h3>
                  <p className="relative mt-2 flex-1 text-white/70">{d}</p>
                  <span className="relative mt-8 inline-flex items-center gap-2 font-semibold text-accent">Explore <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-2">→</span></span>
                </Link>
              </Tilt>
            </Item>
          ))}
        </Stagger>
      </section>

      {/* BUILDER TEASER */}
      <section className="container-x pt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-surface to-white p-8 ring-1 ring-line sm:p-12 lg:p-16">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <Reveal x={-30} y={0}>
              <p className="eyebrow">System builder</p><h2 className="h-section">Not sure what size you need?</h2>
              <p className="mt-4 max-w-lg text-muted">Enter your monthly bill and see an indicative array size, panel count and roof area. Every assumption is visible and editable. It is an estimate; our team confirms each quote.</p>
              <Link href="/builder" className="btn-primary mt-8 !px-8">Try the builder →</Link>
            </Reveal>
            <Reveal x={30} y={0}>
              <Parallax speed={20}>
                <div className="card p-6" aria-hidden>
                  <div className="flex items-center justify-between text-sm"><span className="font-semibold text-navy">Indicative result</span><span className="badge">Illustration</span></div>
                  <div className="mt-6 flex h-36 items-end gap-3">
                    {[40, 62, 50, 78, 90, 70, 100].map((h, i) => <div key={i} className="flex-1 origin-bottom rounded-t-lg bg-gradient-to-t from-navy to-navy-700" style={{ height: `${h}%`, animation: `grow-y 1s ${0.1 * i}s var(--ease-out) both` }} />)}
                  </div>
                  <div className="mt-5 grid grid-cols-3 gap-3 text-center">{[["kW", "Array size"], ["#", "Panels"], ["m²", "Roof area"]].map(([a, b]) => <div key={b} className="rounded-xl bg-surface p-3"><p className="font-display text-lg font-bold text-navy">{a}</p><p className="text-xs text-muted">{b}</p></div>)}</div>
                </div>
              </Parallax>
            </Reveal>
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="container-x pt-24">
        <Reveal className="max-w-2xl"><p className="eyebrow">Why buy here</p><h2 className="h-section">Clear, checked and documented</h2></Reveal>
        <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map(([t, d, icon]) => (
            <Item key={t} className="card group p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy/5 text-navy transition-colors duration-300 group-hover:bg-navy group-hover:text-accent"><Svg d={icon} /></span>
              <h3 className="mt-5 font-display text-lg font-bold text-navy">{t}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </Item>
          ))}
        </Stagger>
      </section>
    </>
  );
}
