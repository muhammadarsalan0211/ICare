import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";
import Img from "@/components/Img.jsx";
import { getResources } from "@/lib/site.js";

export const metadata = { title: "Resources", description: "Guides and tools for planning a solar purchase." };
export const dynamic = "force-dynamic";

const tools = [
  ["Solar system builder", "/builder", "Estimate array size from your bill, with every assumption editable."],
  ["Compare products", "/compare", "Put specifications side by side before you decide."],
  ["Frequently asked questions", "/faq", "Ordering, quotations, payment and stock."],
  ["Warranty and shipping", "/policies/warranty", "What is covered, charges and return terms."],
];

const date = (s) => (s ? new Date(s).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "");

export default async function Resources() {
  const guides = await getResources();
  return (
    <>
      <PageHeader eyebrow="Learn" title={"Resources"}>Guides and tools for planning a solar purchase.</PageHeader>
      <div className="container-x py-12">
        <h2 className="font-display text-2xl font-bold text-navy">Guides</h2>
        <ul className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {guides.map((g) => (
            <li key={g.id}>
              <Link href={`/resources/${g.slug}`} className="card group flex h-full flex-col overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:border-navy/30 hover:shadow-[var(--shadow-lift)]">
                <div className="aspect-[16/9] overflow-hidden bg-surface"><Img src={g.cover} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" fallback={<div className="h-full w-full bg-gradient-to-br from-navy-700 to-ink" />} /></div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent-700">{g.category} · {g.read_minutes} min read</p>
                  <h3 className="mt-2 font-display text-lg font-bold leading-snug text-navy">{g.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted">{g.excerpt}</p>
                  <p className="mt-4 text-xs text-muted">{date(g.published_on)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="mt-14 font-display text-2xl font-bold text-navy">Tools and help</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map(([t, h, d]) => <li key={h}><Link href={h} className="card block h-full p-5 hover:border-navy hover:shadow-md"><span className="font-bold text-navy">{t}</span><span className="mt-1 block text-sm text-muted">{d}</span></Link></li>)}
        </ul>
      </div>
    </>
  );
}
