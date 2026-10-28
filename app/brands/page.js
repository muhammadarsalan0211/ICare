import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";
import { db } from "@/lib/db.js";

export const metadata = { title: "Brands" };
export const dynamic = "force-dynamic";

export default function Brands() {
  const rows = db.prepare("SELECT b.slug, b.name, COUNT(p.id) n FROM brands b LEFT JOIN products p ON p.brand_id=b.id AND p.active=1 GROUP BY b.id ORDER BY b.name").all();
  return (
    <>
      <PageHeader eyebrow="Catalogue" title={"Brands"}></PageHeader>
      <div className="container-x py-12">
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((b) => <li key={b.slug}><Link href={`/shop?brand=${b.slug}`} className="card block p-5 hover:border-navy"><span className="font-bold text-navy">{b.name}</span><span className="block text-sm text-muted">{b.n} product{b.n === 1 ? "" : "s"}</span></Link></li>)}
      </ul>
    </div>
    </>
  );
}
