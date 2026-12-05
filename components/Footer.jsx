import Link from "next/link";
import Logo from "./Logo.jsx";
import { getCompany } from "@/lib/site.js";

const cols = [
  { h: "Shop", l: [["Solar panels", "/shop?category=solar-panels"], ["Inverters", "/shop?category=inverters"], ["Batteries", "/shop?category=batteries"], ["Solar packages", "/packages"], ["Compare", "/compare"]] },
  { h: "Solutions", l: [["Residential", "/solutions/residential"], ["Commercial", "/solutions/commercial"], ["Industrial", "/solutions/industrial"], ["System builder", "/builder"]] },
  { h: "Company", l: [["About us", "/about"], ["Projects", "/projects"], ["Resources", "/resources"], ["Contact", "/contact"], ["FAQ", "/faq"]] },
  { h: "Policies", l: [["Shipping", "/policies/shipping"], ["Returns", "/policies/returns"], ["Warranty", "/policies/warranty"], ["Privacy", "/policies/privacy"], ["Terms", "/policies/terms"]] },
];
const words = ["Solar panels", "Hybrid inverters", "Lithium batteries", "Mounting systems", "Complete packages", "Formal quotations", "Bulk pricing", "System sizing"];

// "Golden hour" call to action on top, then a quiet night-time footer (logo shown in white).
export default async function Footer() {
  const company = await getCompany();
  return (
    <footer className="relative mt-28 overflow-hidden bg-night text-mist">
      {/* GOLDEN HOUR CTA */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-accent-300 via-accent to-ember text-night">
        <div className="pointer-events-none absolute -right-24 -top-24 -z-10 h-[34rem] w-[34rem] rounded-full bg-white/40 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.12] [background-image:repeating-linear-gradient(115deg,#060e20_0_1px,transparent_1px_2.2rem)]" aria-hidden />
        <div className="container-x flex flex-wrap items-end justify-between gap-8 py-16 lg:py-24">
          <div className="max-w-3xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-night/70">Start with a quotation</p>
            <h2 className="font-display font-extrabold leading-[0.95] tracking-[-0.045em] text-[clamp(2.6rem,1.2rem+6vw,5.5rem)] xl:text-[5.5rem]">Ready to go solar?</h2>
            <p className="mt-5 max-w-xl text-lg text-night/80">Tell us about your project and get a formal, itemised quotation you can accept, decline or revise.</p>
          </div>
          <Link href="/quote/new" className="btn !bg-night !px-9 !py-4 text-base !text-white shadow-[0_1.25rem_2.5rem_-1rem_rgb(6_14_32/0.7)] hover:-translate-y-0.5 hover:!bg-dusk">Request a quotation <span aria-hidden>→</span></Link>
        </div>
      </section>

      {/* slim single-row marquee */}
      <div className="marquee overflow-hidden border-b border-white/10 py-4" aria-hidden>
        <div className="marquee-track flex gap-12">
          {[...words, ...words].map((t, i) => (
            <span key={i} className="flex items-center gap-12 font-display text-lg font-bold text-transparent [-webkit-text-stroke:1px_rgb(184_194_217/0.45)]">{t}<span className="text-accent">✦</span></span>
          ))}
        </div>
      </div>

      <div className="container-x relative">
        <div className="grid gap-10 py-16 md:grid-cols-[1.5fr_repeat(4,1fr)]">
          <div>
            <Logo className="h-20" onDark />
            <p className="mt-4 max-w-xs text-sm text-white/80">{company.tagline}.</p>
            <address className="mt-4 text-sm not-italic leading-relaxed text-mist">{company.address}<br />{company.phone}<br />{company.email}</address>
          </div>
          {cols.map((c) => (
            <nav key={c.h} aria-label={c.h}>
              <h2 className="mb-4 font-display text-sm font-bold text-white">{c.h}</h2>
              <ul className="space-y-2.5 text-sm">
                {c.l.map(([t, h]) => <li key={t}><Link href={h} className="inline-block transition hover:translate-x-1 hover:text-accent-300">{t}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 py-5 text-xs text-[#8e9bb8]">
          <span>© {new Date().getFullYear()} {company.name}. All rights reserved.</span>
          <span className="flex gap-4"><Link href="/policies/privacy" className="hover:text-white">Privacy</Link><Link href="/policies/terms" className="hover:text-white">Terms</Link></span>
        </div>
      </div>
    </footer>
  );
}
