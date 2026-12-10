import Link from "next/link";
import { getDb } from "@/lib/mongo.js";
import { getProjects, getTestimonials } from "@/lib/site.js";
import Testimonials from "@/components/Testimonials.jsx";
import Img from "@/components/Img.jsx";
import { getShopCategories, getFeatured, getPackages } from "@/lib/catalog.js";
import ProductCard from "@/components/ProductCard.jsx";
import ProductArt from "@/components/ProductArt.jsx";
import HeroCalculator from "@/components/HeroCalculator.jsx";
import StatementBand from "@/components/StatementBand.jsx";
import PinnedStory from "@/components/PinnedStory.jsx";
import PackageLadder from "@/components/PackageLadder.jsx";
import AccordionPanels from "@/components/AccordionPanels.jsx";
import ProjectsEditorial from "@/components/ProjectsEditorial.jsx";
import SectionHead from "@/components/SectionHead.jsx";
import { Reveal, Stagger, Item, SplitWords, Parallax, Magnetic, Counter } from "@/components/Motion.jsx";
import ProductCarousel from "@/components/ProductCarousel.jsx";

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
  ["Itemised PDF quotations", "Every line, total and validity date in a branded document, with revision history."],
  ["Server-checked pricing", "Prices and stock are re-verified when you order, never trusted from the browser."],
  ["Specs exactly as supplied", "Product data is shown as entered by our catalogue team, with warranty terms."],
  ["Pay your way", "Cash on delivery or bank transfer, with verification before dispatch."],
];

export default async function Home() {
  const [cats, allPackages, featured, projects, testimonials, db] = await Promise.all([
    getShopCategories(), getPackages(), getFeatured(8), getProjects({ featured: true, limit: 3 }), getTestimonials(), getDb(),
  ]);
  const packages = allPackages.slice(0, 3);
  const [productCount, brandCount] = await Promise.all([db.collection("products").countDocuments({ active: { $ne: false } }), db.collection("brands").countDocuments()]);
  const counts = { products: productCount, brands: brandCount, categories: cats.length };

  return (
    <div data-flush>
      {/* 1. HERO "First light": full-bleed night-to-dawn scene; the header floats over it */}
      <section className="relative isolate -mt-[var(--hdr-h)] flex min-h-[48rem] flex-col text-white lg:min-h-[max(100svh,50rem)]">
        {/* the scene itself is the fixed site background (components/SiteBackdrop.jsx); this only darkens it behind the words */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_62%_50%_at_50%_34%,rgb(4_9_24/0.62),transparent_74%),linear-gradient(0deg,rgb(4_9_24/0.72),transparent_36%),linear-gradient(180deg,rgb(4_9_24/0.5),transparent_22%)]" />
        <div aria-hidden className="pointer-events-none absolute right-7 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-4 text-white/50 xl:flex"><span className="h-20 w-px bg-gradient-to-b from-transparent to-white/45" /><span className="text-[0.68rem] font-semibold uppercase tracking-[0.36em] [writing-mode:vertical-rl]">Panels · Inverters · Batteries · Quotations</span><span className="h-20 w-px bg-gradient-to-t from-transparent to-white/45" /></div>
        <div className="container-x flex flex-1 flex-col justify-between gap-12 pb-14 pt-[calc(var(--hdr-h)+1.5rem)] lg:gap-8 lg:pb-20 lg:pt-[calc(var(--hdr-h)+1.5rem)]">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
            <Reveal y={14} intro><span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-white/90"><span className="relative flex h-2 w-2"><span className="absolute inset-0 rounded-full bg-accent" style={{ animation: "pulse-ring 2s ease-out infinite" }} /><span className="relative h-2 w-2 rounded-full bg-accent" /></span>Solar equipment & quotations for Pakistan</span></Reveal>
            <h1 className="h-hero mt-6">
              <span className="block"><SplitWords text="Power your future" delay={0.1} /></span>
              <span className="block"><SplitWords text="with dependable" delay={0.3} /></span>
              <span className="block bg-gradient-to-r from-[#f8cf7a] via-accent to-[#e8a010] bg-clip-text text-transparent drop-shadow-[0_0_2.5rem_rgb(245,167,18,0.4)]"><SplitWords text="solar." delay={0.55} /></span>
            </h1>
            <Reveal delay={0.8} intro><p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/85">Panels, inverters and batteries with clear specifications, transparent pricing and formal quotations.</p></Reveal>
            <Reveal delay={0.95} intro className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
              <Magnetic><Link href="/shop" className="btn-ghost-light !px-7 !py-3">Explore products <span aria-hidden>→</span></Link></Magnetic>
              <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 pl-2 text-xs text-white/75">
                {[[counts.products, "Products"], [counts.categories, "Categories"], [counts.brands, "Brands"]].map(([n, l]) => (
                  <li key={l} className="flex items-baseline gap-2"><span className="font-display text-xl font-extrabold text-white"><Counter to={n} /></span><span className="uppercase tracking-[0.14em]">{l}</span></li>
                ))}
              </ul>
            </Reveal>
          </div>
          <HeroCalculator />
        </div>
      </section>

      {/* 2. STATEMENT (cream): the dawn sheet rising over the hero */}
      <StatementBand text="Every watt specified, priced and documented." hot={["watt"]} />

      {/* 3. PINNED STORY (night) */}
      <PinnedStory steps={steps} />

      {/* 4. CATALOGUE BENTO (dawn) */}
      <section className="bg-cream/[0.9] py-24 lg:py-32">
        <div className="container-x">
          <SectionHead eyebrow="Catalogue" title="Everything for a complete solar system" em="complete" href="/shop" link="Browse all products" />
          <Stagger className="mt-12 grid grid-cols-2 gap-4 lg:auto-rows-[15rem] lg:grid-cols-6">
            {cats.map((c, i) => (
              <Item key={c.slug} className={i === 0 ? "col-span-2 row-span-2 min-h-[22rem] lg:col-span-2 lg:min-h-0" : i === 1 ? "col-span-2 min-h-[12rem] lg:col-span-2 lg:min-h-0" : i < 4 ? "min-h-[12rem] lg:col-span-1 lg:min-h-0" : "col-span-2 min-h-[12rem] lg:col-span-4 lg:min-h-0"}>
                <Link href={`/shop?category=${c.slug}`} className="group relative flex h-full flex-col justify-end overflow-hidden rounded-[1.5rem] bg-night p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
                  <Img src={c.image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-110" fallback={<ProductArt category={c.slug} className="absolute inset-0 h-full w-full object-cover opacity-90" />} />
                  <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/25 to-transparent" />
                  <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-all duration-500 group-hover:bg-accent group-hover:text-night" aria-hidden>↗</span>
                  <div className="relative text-white">
                    <h3 className={`font-display font-bold tracking-tight ${i === 0 ? "text-3xl" : "text-xl"}`}>{c.name}</h3>
                    <p className={`mt-1 line-clamp-2 max-w-sm text-sm text-white/80 transition-opacity duration-300 ${i === 0 ? "" : "lg:opacity-0 lg:group-hover:opacity-100"}`}>{c.blurb}</p>
                  </div>
                </Link>
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 5. FEATURED RAIL (white) */}
      <section className="bg-white/[0.9]"><div className="container-x py-24 lg:py-32">
        <SectionHead eyebrow="Featured" title="Popular right now" em="Popular" href="/shop" link="View all" />
        <div className="mt-12"><ProductCarousel>{featured.map((p) => <ProductCard key={p.id} p={p} />)}</ProductCarousel></div>
      </div></section>

      {/* 6. PACKAGES LADDER (night) */}
      <section className="relative overflow-hidden bg-night/[0.74] py-24 text-white lg:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(50rem_26rem_at_90%_0%,rgb(245_167_18/0.14),transparent_70%),radial-gradient(40rem_26rem_at_0%_100%,rgb(27_58_107/0.55),transparent_70%)]" aria-hidden />
        <div className="container-x relative">
          <SectionHead dark eyebrow="Solar packages" title="Complete systems, specified together" em="specified" href="/packages" link="See all packages" />
          <PackageLadder packages={packages} />
        </div>
      </section>

      {/* 7. SOLUTIONS (asymmetric accordion) */}
      <section className="bg-white/[0.9]"><div className="container-x py-24 lg:py-32">
        <SectionHead eyebrow="Solutions" title="Built around how you use energy" em="energy" className="max-w-3xl" />
        <AccordionPanels items={solutions} />
      </div></section>

      {/* 8. PROJECTS (editorial, cream) */}
      {projects.length > 0 && (
        <section className="bg-cream/[0.9] py-24 lg:py-32">
          <div className="container-x">
            <SectionHead eyebrow="Projects" title="Recent installations" em="installations" href="/projects" link="All projects" />
            <ProjectsEditorial projects={projects} />
          </div>
        </section>
      )}

      {/* 9. BUILDER (dusk): the home calculator continues here in full */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy/[0.82] via-navy-700/[0.78] to-night/[0.82] py-24 text-white lg:py-32">
        <div className="grid-lines absolute inset-0 opacity-60" aria-hidden />
        <div className="container-x relative grid items-center gap-14 lg:grid-cols-2">
          <Reveal x={-30} y={0}>
            <SectionHead dark eyebrow="System builder" title="Not sure what size you need?" em="size" />
            <p className="mt-5 max-w-lg text-lg text-mist">Enter your monthly bill and see an indicative array size, panel count and roof area. Every assumption is visible and editable. It is an estimate; our team confirms each quote.</p>
            <Magnetic className="mt-8"><Link href="/builder" className="btn-accent !px-8 !py-3.5">Try the builder <span aria-hidden>→</span></Link></Magnetic>
          </Reveal>
          <Reveal x={30} y={0}>
            <Parallax speed={18}>
              <div className="rounded-3xl border border-white/15 bg-night/70 p-6" aria-hidden>
                <div className="flex items-center justify-between text-sm"><span className="font-semibold text-white">Indicative result</span><span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-mist">Illustration</span></div>
                <div className="mt-6 flex h-36 items-end gap-3">
                  {[40, 62, 50, 78, 90, 70, 100].map((h, i) => <div key={i} className="flex-1 origin-bottom rounded-t-lg bg-gradient-to-t from-accent-700 via-accent to-accent-300" style={{ height: `${h}%`, animation: `grow-y 1s ${0.1 * i}s var(--ease-out) both` }} />)}
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3 text-center">{[["kW", "Array size"], ["#", "Panels"], ["m²", "Roof area"]].map(([a, b]) => <div key={b} className="rounded-xl bg-white/[0.07] p-3"><p className="font-display text-lg font-bold text-accent">{a}</p><p className="text-xs text-mist">{b}</p></div>)}</div>
              </div>
            </Parallax>
          </Reveal>
        </div>
      </section>

      {/* 10. WHY + TESTIMONIALS */}
      <section className="bg-white/[0.9]"><div className="container-x py-24 lg:py-32">
        <SectionHead eyebrow="Why buy here" title="Clear, checked and documented" em="checked" className="max-w-3xl" />
        <Stagger className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map(([t, d], i) => (
            <Item key={t}>
              <div className="group border-t border-navy/15 pt-6">
                <span className="numeral outline-text block !text-[4.5rem] [--stroke:var(--brand-navy)] opacity-60 transition-all duration-500 group-hover:[--stroke:var(--accent)] group-hover:opacity-100" aria-hidden>0{i + 1}</span>
                <h3 className="mt-5 font-display text-xl font-bold text-navy">{t}</h3>
                <p className="mt-2 leading-relaxed text-muted">{d}</p>
              </div>
            </Item>
          ))}
        </Stagger>
      </div></section>
      {testimonials.length > 0 && (
        <section className="bg-cream/[0.9] py-24 lg:py-32">
          <div className="container-x">
            <SectionHead eyebrow="Customers" title="What people say about working with us" em="people" className="max-w-3xl" />
            <Reveal className="mt-12"><Testimonials items={testimonials} /></Reveal>
          </div>
        </section>
      )}
    </div>
  );
}
