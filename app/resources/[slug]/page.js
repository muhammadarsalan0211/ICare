import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader.jsx";
import Img from "@/components/Img.jsx";
import Markdown from "@/components/Markdown.jsx";
import { getResource, getResources } from "@/lib/site.js";

export const dynamic = "force-dynamic";

const date = (s) => (s ? new Date(s).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }) : "");

export async function generateMetadata({ params }) {
  const g = await getResource((await params).slug);
  return g ? { title: g.title, description: g.excerpt } : {};
}

export default async function Guide({ params }) {
  const g = await getResource((await params).slug);
  if (!g) notFound();
  const more = (await getResources()).filter((x) => x.slug !== g.slug).slice(0, 3);
  return (
    <>
      <PageHeader eyebrow={`${g.category} · ${g.read_minutes} min read`} title={g.title}>{g.excerpt}</PageHeader>
      <article className="container-x max-w-3xl py-12">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted"><Link href="/resources" className="hover:underline">Resources</Link> / <span>{g.category}</span></nav>
        <div className="aspect-[16/8] overflow-hidden rounded-2xl bg-surface"><Img src={g.cover} alt="" className="h-full w-full object-cover" fallback={<div className="h-full w-full bg-gradient-to-br from-navy-700 to-ink" />} /></div>
        <p className="mt-4 text-sm text-muted">{g.author} · {date(g.published_on)}</p>
        <div className="mt-6"><Markdown text={g.body} /></div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface p-8">
          <div><h2 className="font-display text-xl font-bold text-navy">Ready to size your system?</h2><p className="mt-1 text-muted">Use the builder, then ask us for an itemised quotation.</p></div>
          <div className="flex gap-3"><Link href="/builder" className="btn-outline">Open the builder</Link><Link href="/quote/new" className="btn-primary">Request a quotation</Link></div>
        </div>
        {more.length > 0 && (
          <section className="mt-12"><h2 className="font-display text-xl font-bold text-navy">More guides</h2>
            <ul className="mt-4 space-y-2">{more.map((x) => <li key={x.id}><Link href={`/resources/${x.slug}`} className="link-u font-semibold text-navy">{x.title}</Link></li>)}</ul></section>
        )}
      </article>
    </>
  );
}
