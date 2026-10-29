import Link from "next/link";
import { getDb } from "@/lib/mongo.js";
import { getCategories } from "@/lib/catalog.js";
import { requirePerm } from "@/lib/auth.js";
import { adjustStock } from "@/app/actions/admin.js";
import { money } from "@/lib/format.js";

export const metadata = { title: "Products & stock" };

export default async function AdminProducts() {
  await requirePerm("products");
  const [rows, cats] = await Promise.all([(await getDb()).collection("products").find().sort({ created_at: -1, _id: 1 }).toArray(), getCategories()]);
  const cname = Object.fromEntries(cats.map((c) => [c.slug, c.name]));
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h-section">Products & stock</h1><Link href="/admin/products/new" className="btn-primary">Add product</Link></div>
      <div className="card mt-5 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="bg-surface text-left text-navy"><tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th></tr></thead>
          <tbody>{rows.map((p) => (
            <tr key={p._id} className="border-t border-line">
              <td className="p-3"><Link className="font-medium text-navy underline" href={`/admin/products/${encodeURIComponent(p._id)}`}>{p.name}</Link><span className="block text-xs text-muted">{p.sku}</span></td>
              <td className="p-3">{cname[p.category] || p.category}</td>
              <td className="p-3">{p.quote_only ? "Quote only" : money(p.price)}</td>
              <td className="p-3">{p.quote_only ? "—" : (
                <form action={adjustStock.bind(null, p._id)} className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`s${p._id}`}>Stock for {p.name}</label>
                  <input id={`s${p._id}`} name="stock" type="number" min="0" defaultValue={p.stock} className="input !w-24 !py-1.5" />
                  <button className="text-sm font-medium text-navy underline">Set</button></form>)}</td>
              <td className="p-3">{p.active !== false ? "Active" : "Hidden"}</td>
            </tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
