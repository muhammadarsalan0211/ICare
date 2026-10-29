import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader.jsx";
import { getPolicy } from "@/lib/site.js";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const p = await getPolicy((await params).slug);
  return p ? { title: p.title } : {};
}

export default async function Policy({ params }) {
  const p = await getPolicy((await params).slug);
  if (!p) notFound();
  return (
    <>
      <PageHeader eyebrow="Policy" title={p.title}></PageHeader>
      <div className="container-x max-w-5xl py-12">
        <div className="mt-5 space-y-4 text-foreground/90">{p.body.map((t, i) => <p key={i}>{t}</p>)}</div>
      </div>
    </>
  );
}
