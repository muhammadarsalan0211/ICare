import Link from "next/link";
import Img from "./Img.jsx";
import { Reveal } from "./Motion.jsx";

const TYPE = { residential: "Residential", commercial: "Commercial", industrial: "Industrial" };

// Projects as alternating large image + text rows (editorial), numbered. Content is whatever is in the database (demo data is marked).
export default function ProjectsEditorial({ projects }) {
  return (
    <div className="mt-14 space-y-20 lg:space-y-28">
      {projects.map((p, i) => (
        <Reveal key={p.id} y={40}>
          <article className="group grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
            <Link href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden className={`relative block aspect-[16/11] overflow-hidden rounded-[2rem] bg-navy lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
              <Img src={p.cover} alt={p.image_alt || p.title} className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]" fallback={<div className="h-full w-full bg-gradient-to-br from-navy-700 to-night" />} />
              <span className="absolute bottom-4 left-4 rounded-full bg-night/80 px-4 py-1.5 font-display text-sm font-extrabold text-accent">{p.capacity_kw} kW</span>
            </Link>
            <div className={`lg:col-span-5 ${i % 2 ? "lg:order-1" : ""}`}>
              <span className="numeral outline-text block !text-[clamp(3.5rem,2rem+6vw,6rem)] [--stroke:var(--brand-navy)] opacity-30 xl:!text-[6rem]" aria-hidden>0{i + 1}</span>
              <p className="eyebrow mt-4">{[p.city, TYPE[p.type] || p.type].filter(Boolean).join(" · ")}</p>
              <h3 className="font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-navy xl:text-[2.6rem]"><Link href={`/projects/${p.slug}`} className="link-u">{p.title}</Link></h3>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">{p.summary}</p>
              <Link href={`/projects/${p.slug}`} className="mt-6 inline-flex items-center gap-2 font-semibold text-navy">View project <span aria-hidden className="transition-transform group-hover:translate-x-2">→</span></Link>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
