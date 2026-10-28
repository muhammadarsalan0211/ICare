import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";
import { notFound } from "next/navigation";
import { SOLUTIONS } from "@/lib/content.js";
import { searchProducts } from "@/lib/catalog.js";
import ProductCard from "@/components/ProductCard.jsx";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return Object.keys(SOLUTIONS).map((type) => ({ type }));
}

export async function generateMetadata({ params }) {
  const s = SOLUTIONS[(await params).type];
  return s ? { title: s.title, description: s.intro } : {};
}

export default async function Solution({ params }) {
  const s = SOLUTIONS[(await params).type];
  if (!s) notFound();
  const items = s.categories.flatMap((c) => searchProducts({ category: c, pageSize: 2 }).items).slice(0, 4);
  return (
    <>
      <PageHeader eyebrow="Solutions" title={s.title}>{s.intro}</PageHeader>
      <div className="container-x py-12">
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">{s.points.map((p) => <li key={p} className="card flex gap-2 p-4 text-sm"><span aria-hidden className="font-bold text-accent-700">✓</span>{p}</li>)}</ul>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/quote/new" className="btn-primary">Request a quotation</Link><Link href="/builder" className="btn-outline">Size a system</Link></div>
      <h2 className="h-section mt-12">Relevant products</h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </div>
    </>
  );
}
