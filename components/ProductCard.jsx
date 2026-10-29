import Link from "next/link";
import { ProductImage } from "./Img.jsx";
import AddButtons from "./AddButtons.jsx";
import { money } from "@/lib/format.js";

export default function ProductCard({ p }) {
  const stock = p.quote_only ? "Quote only" : p.stock > 0 ? (p.stock < 10 ? `Only ${p.stock} left` : "In stock") : "Out of stock";
  const good = p.stock > 0 || p.quote_only;
  return (
    <article className="group card flex flex-col overflow-hidden transition-all duration-500 hover:-translate-y-1.5 hover:border-navy/20 hover:shadow-[var(--shadow-lift)]">
      <Link href={`/product/${p.slug}`} className="relative block overflow-hidden" tabIndex={-1} aria-hidden>
        <div className="aspect-[4/3] w-full overflow-hidden bg-white"><ProductImage product={p} className="transition-transform duration-700 ease-out group-hover:scale-[1.06]" /></div>
        <span className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[0.7rem] font-bold backdrop-blur ${good ? "text-ok" : "text-danger"}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${good ? "bg-ok" : "bg-danger"}`} />{stock}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-accent-700">{p.category_name}</p>
        <h3 className="mt-1.5 min-h-[2.8rem] text-[1.02rem] font-semibold leading-snug text-navy"><Link href={`/product/${p.slug}`} className="link-u">{p.name}</Link></h3>
        <p className="text-xs text-muted">{p.brand_name}</p>
        <p className="mt-auto pb-4 pt-4 font-display text-xl font-bold text-navy">{money(p.price)}</p>
        <AddButtons product={p} compact />
      </div>
    </article>
  );
}
