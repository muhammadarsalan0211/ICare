import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";
import Img from "@/components/Img.jsx";
import { getBrands } from "@/lib/catalog.js";
import { getDb } from "@/lib/mongo.js";

export const metadata = { title: "Brands" };
export const dynamic = "force-dynamic";

export default async function Brands() {
  const [brands, counts] = await Promise.all([
    getBrands(),
    getDb().then((db) => db.collection("products").aggregate([{ $match: { active: { $ne: false } } }, { $group: { _id: "$brand", n: { $sum: 1 } } }]).toArray()),
  ]);
  const n = Object.fromEntries(counts.map((r) => [r._id, r.n]));
  return (
    <>
      <PageHeader eyebrow="Catalogue" title={"Brands"}>The brands behind the products in our catalogue.</PageHeader>
      <div className="container-x py-12">
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((b) => (
            <li key={b.slug}>
              <Link href={`/shop?brand=${b.slug}`} className="card group block h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:border-navy/30 hover:shadow-[var(--shadow-lift)]">
                <div className="flex h-20 items-center justify-center rounded-lg bg-surface p-3">
                  <Img src={b.logo} alt={`${b.name} logo`} className="max-h-full max-w-full object-contain" fallback={<span className="font-display text-xl font-bold text-navy">{b.name}</span>} />
                </div>
                <p className="mt-4 font-display text-lg font-bold text-navy">{b.name}</p>
                <p className="text-sm text-muted">{n[b.slug] || 0} product{(n[b.slug] || 0) === 1 ? "" : "s"}{b.country ? ` · ${b.country}` : ""}</p>
                {b.description && <p className="mt-2 text-sm text-muted">{b.description}</p>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
