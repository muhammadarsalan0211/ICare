"use client";
import { useActionState } from "react";
import { saveProduct } from "@/app/actions/admin.js";

export default function ProductForm({ product, categories, brands }) {
  const [state, action, pending] = useActionState(saveProduct.bind(null, product?.id ?? null), null);
  const p = product || { active: true, stock: 0 };
  const specs = Object.entries(p.specs || {}).map(([k, v]) => `${k}: ${v}`).join("\n");
  const images = (p.images || []).join("\n");
  return (
    <form action={action} className="card grid gap-4 p-5 sm:grid-cols-2">
      <div><label className="label" htmlFor="sku">SKU{product ? " (cannot be changed)" : ""}</label><input id="sku" name="sku" required readOnly={!!product} defaultValue={p.sku} className="input" /></div>
      <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" required defaultValue={p.name} className="input" /></div>
      <div><label className="label" htmlFor="category">Category</label><select id="category" name="category" defaultValue={p.category} className="input">{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
      <div><label className="label" htmlFor="brand">Brand</label><select id="brand" name="brand" defaultValue={p.brand ?? ""} className="input"><option value="">—</option>{brands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}</select></div>
      <div><label className="label" htmlFor="price">Price (PKR, whole rupees)</label><input id="price" name="price" type="number" min="0" step="1" defaultValue={p.price ?? ""} className="input" /></div>
      <div><label className="label" htmlFor="stock">Stock</label><input id="stock" name="stock" type="number" min="0" step="1" defaultValue={p.stock} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="warranty">Warranty</label><input id="warranty" name="warranty" defaultValue={p.warranty} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={3} defaultValue={p.description} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="images">Images (one https link or file path per line; the first is the main image)</label><textarea id="images" name="images" rows={3} defaultValue={images} className="input font-mono" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="specs">Specifications (one “Name: value” per line)</label><textarea id="specs" name="specs" rows={6} defaultValue={specs} className="input font-mono" /></div>
      <div className="flex flex-wrap gap-5 sm:col-span-2 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="quote_only" defaultChecked={!!p.quote_only} /> Quote only (no online price)</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={!!p.featured} /> Featured</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={p.active !== false} /> Active (visible)</label>
      </div>
      {state?.error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-danger sm:col-span-2">{state.error}</p>}
      <div className="sm:col-span-2"><button className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save product"}</button></div>
    </form>
  );
}
