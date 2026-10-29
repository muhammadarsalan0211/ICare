import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";
import PackageCard from "@/components/PackageCard.jsx";
import { Reveal, Stagger, Item } from "@/components/Motion.jsx";
import { getPackages } from "@/lib/catalog.js";

export const metadata = { title: "Solar packages", description: "Complete, ready-to-quote solar systems: panels, inverter and mounting specified together." };
export const dynamic = "force-dynamic";

const includes = [
  ["Matched components", "Panels, inverter and (optionally) storage specified to work together."],
  ["Itemised quotation", "A dated PDF showing every line, with revisions if your needs change."],
  ["Engineer-confirmed", "Final size and design are confirmed by our team before you commit."],
];

export default async function Packages() {
  const items = await getPackages();
  return (
    <>
      <PageHeader eyebrow="Complete systems" title="Solar packages">Ready-to-quote systems with everything specified together. Packages are priced by quotation so the design fits your site.</PageHeader>
      <div className="container-x py-14">
        <Stagger className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {items.map((p, i) => <Item key={p.id}><PackageCard p={p} featured={i === 0} /></Item>)}
        </Stagger>
        {!items.length && <p className="text-muted">No packages are listed yet.</p>}

        <Reveal className="mt-16 grid gap-5 md:grid-cols-3">
          {includes.map(([t, d]) => <div key={t} className="card p-6"><h2 className="font-display text-lg font-bold text-navy">{t}</h2><p className="mt-2 text-sm text-muted">{d}</p></div>)}
        </Reveal>
        <Reveal className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-surface p-8">
          <div><h2 className="font-display text-xl font-bold text-navy">Need a different size?</h2><p className="mt-1 text-muted">Use the builder for an estimate, or send us your requirements.</p></div>
          <div className="flex gap-3"><Link href="/builder" className="btn-outline">Size my system</Link><Link href="/quote/new" className="btn-primary">Request a quotation</Link></div>
        </Reveal>
      </div>
    </>
  );
}
