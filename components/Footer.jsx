import Link from "next/link";
import Logo from "./Logo.jsx";
import { getCompany } from "@/lib/site.js";

const cols = [
  { h: "Shop", l: [["Solar panels", "/shop?category=solar-panels"], ["Inverters", "/shop?category=inverters"], ["Batteries", "/shop?category=batteries"], ["Solar packages", "/packages"], ["Compare", "/compare"]] },
  { h: "Solutions", l: [["Residential", "/solutions/residential"], ["Commercial", "/solutions/commercial"], ["Industrial", "/solutions/industrial"], ["System builder", "/builder"]] },
  { h: "Company", l: [["About us", "/about"], ["Projects", "/projects"], ["Resources", "/resources"], ["Contact", "/contact"], ["FAQ", "/faq"]] },
  { h: "Policies", l: [["Shipping", "/policies/shipping"], ["Returns", "/policies/returns"], ["Warranty", "/policies/warranty"], ["Privacy", "/policies/privacy"], ["Terms", "/policies/terms"]] },
];

// Light footer so the navy/grey logo shows in its own colours, with no background chip.
export default async function Footer() {
  const company = await getCompany();
  return (
    <footer className="relative mt-32 overflow-hidden bg-gradient-to-b from-surface to-[#e9eef7] text-muted">
      <div className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-accent/15 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-navy/10 blur-3xl" />
      <div className="container-x relative pt-0">
        <div className="mt-14 mb-14 rounded-3xl bg-gradient-to-br from-navy-700 via-navy to-ink p-8 text-white shadow-[var(--shadow-lift)] sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl"><h2 className="font-display text-2xl font-extrabold sm:text-3xl">Ready to go <span className="text-accent">solar</span>?</h2><p className="mt-1 text-white/75">Tell us about your project and get a formal, itemised quotation.</p></div>
            <Link href="/quote/new" className="btn-accent">Request a quotation →</Link>
          </div>
        </div>
        <div className="grid gap-10 pb-14 md:grid-cols-[1.5fr_repeat(4,1fr)]">
          <div>
            <Logo className="h-24" />
            <p className="mt-4 max-w-xs text-sm text-navy/80">{company.tagline}.</p>
            <address className="mt-4 text-sm not-italic leading-relaxed">{company.address}<br />{company.phone}<br />{company.email}</address>
          </div>
          {cols.map((c) => (
            <nav key={c.h} aria-label={c.h}>
              <h2 className="mb-4 font-display text-sm font-bold text-navy">{c.h}</h2>
              <ul className="space-y-2.5 text-sm">
                {c.l.map(([t, h]) => <li key={t}><Link href={h} className="inline-block transition hover:translate-x-1 hover:text-navy">{t}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-navy/10 py-5 text-xs">
          <span>© {new Date().getFullYear()} {company.name}. All rights reserved.</span>
          <span className="flex gap-4"><Link href="/policies/privacy" className="hover:text-navy">Privacy</Link><Link href="/policies/terms" className="hover:text-navy">Terms</Link></span>
        </div>
      </div>
    </footer>
  );
}
