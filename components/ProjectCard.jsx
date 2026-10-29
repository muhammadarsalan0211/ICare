import Link from "next/link";
import Img from "./Img.jsx";

const TYPE = { residential: "Residential", commercial: "Commercial", industrial: "Industrial" };

export default function ProjectCard({ p }) {
  return (
    <article className="group card flex flex-col overflow-hidden transition-all duration-500 hover:-translate-y-1.5 hover:border-navy/20 hover:shadow-[var(--shadow-lift)]">
      <Link href={`/projects/${p.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-surface" tabIndex={-1} aria-hidden>
        <Img src={p.cover} alt={p.image_alt || p.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]" fallback={<div className="h-full w-full bg-gradient-to-br from-navy-700 to-ink" />} />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[0.7rem] font-bold text-navy backdrop-blur">{TYPE[p.type] || p.type}</span>
        <span className="absolute bottom-3 right-3 rounded-full bg-navy px-3 py-1 font-display text-sm font-extrabold text-accent shadow-lg">{p.capacity_kw} kW</span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-accent-700">{p.city}</p>
        <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-navy"><Link href={`/projects/${p.slug}`} className="link-u">{p.title}</Link></h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{p.summary}</p>
        <Link href={`/projects/${p.slug}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy">View project <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span></Link>
      </div>
    </article>
  );
}
