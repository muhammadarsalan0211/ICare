import { requirePerm } from "@/lib/auth.js";
import { getCategories, getBrands, invalidateCatalogCache } from "@/lib/catalog.js";
import { addTaxonomy } from "@/app/actions/admin.js";

export const metadata = { title: "Categories & brands" };

function Add({ kind, label }) {
  return (
    <form action={addTaxonomy.bind(null, kind)} className="mt-3 flex gap-2">
      <label className="sr-only" htmlFor={`n-${kind}`}>New {label}</label>
      <input id={`n-${kind}`} name="name" required maxLength={80} placeholder={`New ${label}`} className="input" />
      <button className="btn-primary">Add</button>
    </form>
  );
}

export default async function Catalog() {
  await requirePerm("products");
  invalidateCatalogCache();
  const [cats, brands] = await Promise.all([getCategories(), getBrands()]);
  return (
    <div className="space-y-8">
      <h1 className="h-section">Categories & brands</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <section className="card p-4"><h2 className="font-bold text-navy">Categories</h2><ul className="mt-2 text-sm">{cats.map((c) => <li key={c.id} className="border-b border-line py-1.5">{c.name} <span className="text-muted">/{c.slug}</span></li>)}</ul><Add kind="category" label="category" /></section>
        <section className="card p-4"><h2 className="font-bold text-navy">Brands</h2><ul className="mt-2 text-sm">{brands.map((b) => <li key={b.id} className="border-b border-line py-1.5">{b.name}</li>)}</ul><Add kind="brand" label="brand" /></section>
      </div>
    </div>
  );
}
