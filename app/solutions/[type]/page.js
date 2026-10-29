import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";
import { notFound } from "next/navigation";
import { getSolution } from "@/lib/site.js";
import { getProjects } from "@/lib/site.js";
import { searchProducts } from "@/lib/catalog.js";
import ProductCard from "@/components/ProductCard.jsx";
import ProjectCard from "@/components/ProjectCard.jsx";
import Img from "@/components/Img.jsx";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const s = await getSolution((await params).type);
  return s ? { title: s.title, description: s.intro } : {};
}

export default async function Solution({ params }) {
  const s = await getSolution((await params).type);
  if (!s) notFound();
  const [productSets, projects] = await Promise.all([
    Promise.all(s.categories.map((c) => searchProducts({ category: c, pageSize: 2 }))),
    getProjects({ type: s.slug, limit: 3 }),
  ]);
  const items = productSets.flatMap((r) => r.items).slice(0, 4);
  return (
    <>
      <PageHeader eyebrow="Solutions" title={s.title}>{s.intro}</PageHeader>
      <div className="container-x py-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            {s.typical_size && <p className="badge">Typical size: {s.typical_size}</p>}
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">{s.points.map((p) => <li key={p} className="card flex gap-2 p-4 text-sm"><span aria-hidden className="font-bold text-accent-700">✓</span>{p}</li>)}</ul>
            <div className="mt-6 flex flex-wrap gap-3"><Link href="/quote/new" className="btn-primary">Request a quotation</Link><Link href="/builder" className="btn-outline">Size a system</Link></div>
          </div>
          {s.image && <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-surface"><Img src={s.image} alt={s.title} className="h-full w-full object-cover" fallback={<div className="h-full w-full bg-gradient-to-br from-navy-700 to-ink" />} /></div>}
        </div>

        {projects.length > 0 && (
          <section className="mt-16" aria-labelledby="proj">
            <div className="flex flex-wrap items-end justify-between gap-4"><h2 id="proj" className="h-section">Recent {s.slug} projects</h2><Link href={`/projects?type=${s.slug}`} className="link-u font-semibold text-navy">All {s.slug} projects →</Link></div>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
          </section>
        )}

        <h2 className="h-section mt-16">Relevant products</h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </div>
    </>
  );
}
