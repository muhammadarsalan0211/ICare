"use client";
import { useActionState } from "react";
import { saveProduct } from "@/app/actions/admin.js";

export default function ProductForm({ product, categories, brands }) {
  const [state, action, pending] = useActionState(saveProduct.bind(null, product?.id ?? null), null);
  const p = product || { active: 1, stock: 0 };
  const specs = Object.entries(p.specs || {}).map(([k, v]) => `${k}: ${v}`).join("\n");
  return (
    <form action={action} className="card grid gap-4 p-5 sm:grid-cols-2">
      <div><label className="label" htmlFor="sku">SKU</label><input id="sku" name="sku" required defaultValue={p.sku} className="input" /></div>
      <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" required defaultValue={p.name} className="input" /></div>
      <div><label className="label" htmlFor="category_id">Category</label><select id="category_id" name="category_id" defaultValue={p.category_id} className="input">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
      <div><label className="label" htmlFor="brand_id">Brand</label><select id="brand_id" name="brand_id" defaultValue={p.brand_id ?? ""} className="input"><option value="">—</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
      <div><label className="label" htmlFor="price">Price (PKR, whole rupees)</label><input id="price" name="price" type="number" min="0" step="1" defaultValue={p.price ?? ""} className="input" /></div>
      <div><label className="label" htmlFor="stock">Stock</label><input id="stock" name="stock" type="number" min="0" step="1" defaultValue={p.stock} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="warranty">Warranty</label><input id="warranty" name="warranty" defaultValue={p.warranty} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={3} defaultValue={p.description} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="specs">Specifications (one “Name: value” per line)</label><textarea id="specs" name="specs" rows={6} defaultValue={specs} className="input font-mono" /></div>
      <div className="flex flex-wrap gap-5 sm:col-span-2 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="quote_only" defaultChecked={!!p.quote_only} /> Quote only (no online price)</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={!!p.featured} /> Featured</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={!!p.active} /> Active (visible)</label>
      </div>
      {state?.error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-danger sm:col-span-2">{state.error}</p>}
      <div className="sm:col-span-2"><button className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save product"}</button></div>
    </form>
  );
}
