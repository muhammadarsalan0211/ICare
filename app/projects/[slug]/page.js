import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader.jsx";
import Img from "@/components/Img.jsx";
import ProjectGallery from "@/components/ProjectGallery.jsx";
import ProjectCard from "@/components/ProjectCard.jsx";
import ProductCard from "@/components/ProductCard.jsx";
import { getProject, getProjects, getTestimonials } from "@/lib/site.js";
import { getProductsByIds } from "@/lib/catalog.js";

export const dynamic = "force-dynamic";

const TYPE = { residential: "Residential", commercial: "Commercial", industrial: "Industrial" };
const month = (s) => (s ? new Date(`${s}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }) : "");

export async function generateMetadata({ params }) {
  const p = await getProject((await params).slug);
  return p ? { title: p.title, description: p.summary } : {};
}

export default async function ProjectPage({ params }) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const [products, testimonials, same] = await Promise.all([getProductsByIds(p.products_used || []), getTestimonials(), getProjects({ type: p.type })]);
  const quote = p.testimonial?.quote ? p.testimonial : testimonials.find((t) => t.project === p.slug);
  const related = same.filter((x) => x.slug !== p.slug).slice(0, 3);
  const facts = [["Type", TYPE[p.type] || p.type], ["Location", p.city], ["System size", `${p.capacity_kw} kW`], ["Completed", month(p.completed_on)]].filter(([, v]) => v);
  const story = [["The challenge", p.challenge], ["Our solution", p.solution], ["The result", p.results]].filter(([, v]) => v);

  return (
    <>
      <PageHeader eyebrow={`${TYPE[p.type] || "Project"} · ${p.city}`} title={p.title}>{p.summary}</PageHeader>
      <div className="container-x py-10">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted"><Link href="/" className="hover:underline">Home</Link> / <Link href="/projects" className="hover:underline">Projects</Link> / <span>{p.city}</span></nav>
        <div className="aspect-[16/8] overflow-hidden rounded-2xl bg-surface">
          <Img src={p.cover} alt={p.image_alt || p.title} className="h-full w-full object-cover" fallback={<div className="h-full w-full bg-gradient-to-br from-navy-700 to-ink" />} />
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {facts.map(([k, v]) => <div key={k} className="card p-5"><dt className="text-sm text-muted">{k}</dt><dd className="mt-1 font-display text-xl font-bold text-navy">{v}</dd></div>)}
        </dl>

        {p.highlights?.length > 0 && (
          <section className="mt-12" aria-labelledby="spec">
            <h2 id="spec" className="h-section !text-2xl">System at a glance</h2>
            <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-4">
              {p.highlights.map((h) => <div key={h.label} className="bg-white p-5"><dt className="text-xs font-bold uppercase tracking-wider text-accent-700">{h.label}</dt><dd className="mt-1 font-semibold text-navy">{h.value}</dd></div>)}
            </dl>
          </section>
        )}

        {story.length > 0 && (
          <section className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {story.map(([t, body]) => <div key={t} className="border-t-2 border-navy/20 pt-5"><h2 className="font-display text-xl font-bold text-navy">{t}</h2><p className="mt-3 leading-relaxed text-muted">{body}</p></div>)}
          </section>
        )}

        {p.gallery?.length > 0 && (
          <section className="mt-14" aria-labelledby="gal"><h2 id="gal" className="h-section !text-2xl">Gallery</h2><div className="mt-5"><ProjectGallery images={p.gallery} title={p.title} /></div></section>
        )}

        {quote && (
          <figure className="mt-14 rounded-2xl bg-navy p-8 text-white sm:p-12">
            <blockquote className="max-w-3xl font-display text-2xl leading-snug">“{quote.quote}”</blockquote>
            <figcaption className="mt-5 text-white/70">{quote.name}{quote.role ? `, ${quote.role}` : ""}{quote.city ? `, ${quote.city}` : ""}</figcaption>
          </figure>
        )}

        {products.length > 0 && (
          <section className="mt-14" aria-labelledby="used"><h2 id="used" className="h-section !text-2xl">Products used</h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>
        )}

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface p-8">
          <div><h2 className="font-display text-xl font-bold text-navy">Want something like this?</h2><p className="mt-1 text-muted">Send us your site details and we will prepare an itemised quotation.</p></div>
          <Link href="/quote/new" className="btn-primary">Request a quotation</Link>
        </div>

        {related.length > 0 && (
          <section className="mt-14" aria-labelledby="more"><h2 id="more" className="h-section !text-2xl">More {p.type} projects</h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((x) => <ProjectCard key={x.id} p={x} />)}</div></section>
        )}
      </div>
    </>
  );
}
