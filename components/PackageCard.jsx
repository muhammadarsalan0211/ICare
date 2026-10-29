import Link from "next/link";
import { ProductImage } from "./Img.jsx";
import AddButtons from "./AddButtons.jsx";
import { money } from "@/lib/format.js";

// Complete-system package: shows what is included, priced by quotation unless a price is set.
export default function PackageCard({ p, featured = false }) {
  const size = p.specs["System size"];
  const rest = Object.entries(p.specs).filter(([k]) => k !== "System size");
  return (
    <article className={`group relative flex flex-col overflow-hidden rounded-3xl border transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[var(--shadow-lift)] ${featured ? "border-navy bg-gradient-to-br from-navy-700 to-ink text-white" : "border-line bg-white shadow-[var(--shadow-soft)]"}`}>
      <div className="relative overflow-hidden">
        <div className="aspect-[16/9] w-full overflow-hidden"><ProductImage product={p} fit="cover" className="transition-transform duration-700 group-hover:scale-[1.05]" /></div>
        {size && <span className="absolute left-4 top-4 rounded-full bg-navy px-3.5 py-1.5 font-display text-sm font-extrabold text-accent shadow-lg">{size}</span>}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className={`font-display text-xl font-bold leading-snug ${featured ? "text-white" : "text-navy"}`}><Link href={`/product/${p.slug}`} className="link-u">{p.name}</Link></h3>
        <p className={`mt-2 text-sm ${featured ? "text-white/70" : "text-muted"}`}>{p.description}</p>
        <dl className="mt-5 grid grid-cols-2 gap-2.5 text-sm">
          {rest.map(([k, v]) => (
            <div key={k} className={`rounded-xl px-3 py-2 ${featured ? "bg-white/10" : "bg-surface"}`}><dt className={`text-[0.7rem] font-bold uppercase tracking-wider ${featured ? "text-accent" : "text-accent-700"}`}>{k}</dt><dd className="font-semibold">{v}</dd></div>
          ))}
        </dl>
        <p className={`mt-auto pb-4 pt-5 font-display text-xl font-bold ${featured ? "text-white" : "text-navy"}`}>{p.price != null ? money(p.price) : "Price by quotation"}</p>
        <AddButtons product={p} compact onDark={featured} />
      </div>
    </article>
  );
}
