import Link from "next/link";
import AddButtons from "./AddButtons.jsx";
import { Stagger, Item } from "./Motion.jsx";
import { money } from "@/lib/format.js";

// Packages as a "ladder" of system sizes (the kW figure is the hero of each row) instead of three equal cards.
export default function PackageLadder({ packages }) {
  return (
    <Stagger className="mt-14 border-b border-white/10" gap={0.12}>
      {packages.map((p) => {
        const size = p.specs?.["System size"] || "";
        const kw = parseFloat(size);
        const rest = Object.entries(p.specs || {}).filter(([k]) => k !== "System size");
        return (
          <Item key={p.id}>
            <article className="group relative grid items-center gap-x-10 gap-y-6 border-t border-white/10 py-9 transition-colors duration-500 hover:bg-white/[0.035] lg:grid-cols-[minmax(0,14rem)_1.3fr_1fr_minmax(0,17rem)] lg:px-4">
              <div className="flex items-baseline gap-2" aria-label={size}>
                <span className="numeral outline-text !text-[clamp(4.5rem,2rem+10vw,7.5rem)] [--stroke:var(--accent)] group-hover:[--stroke:var(--accent)] xl:!text-[7.5rem]" aria-hidden>{Number.isFinite(kw) ? kw : "—"}</span>
                <span className="font-display text-xl font-bold text-accent" aria-hidden>kW</span>
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold leading-snug text-white"><Link href={`/product/${p.slug}`} className="link-u">{p.name}</Link></h3>
                <p className="mt-2 max-w-md text-mist">{p.description}</p>
              </div>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                {rest.map(([k, v]) => <div key={k} className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2"><dt className="text-[0.68rem] font-bold uppercase tracking-wider text-accent-300">{k}</dt><dd className="font-semibold text-white">{v}</dd></div>)}
              </dl>
              <div>
                <p className="mb-4 font-display text-xl font-bold text-white">{p.price != null ? money(p.price) : "Price by quotation"}</p>
                <AddButtons product={p} compact onDark />
              </div>
            </article>
          </Item>
        );
      })}
    </Stagger>
  );
}
