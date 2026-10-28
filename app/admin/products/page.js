import Link from "next/link";
import { db } from "@/lib/db.js";
import { requirePerm } from "@/lib/auth.js";
import { adjustStock } from "@/app/actions/admin.js";
import { money } from "@/lib/format.js";

export const metadata = { title: "Products & stock" };

export default async function AdminProducts() {
  await requirePerm("products");
  const rows = db.prepare("SELECT p.*, c.name AS category FROM products p JOIN categories c ON c.id=p.category_id ORDER BY p.id DESC").all();
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h-section">Products & stock</h1><Link href="/admin/products/new" className="btn-primary">Add product</Link></div>
      <div className="card mt-5 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="bg-surface text-left text-navy"><tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th></tr></thead>
          <tbody>{rows.map((p) => (
            <tr key={p.id} className="border-t border-line">
              <td className="p-3"><Link className="font-medium text-navy underline" href={`/admin/products/${p.id}`}>{p.name}</Link><span className="block text-xs text-muted">{p.sku}</span></td>
              <td className="p-3">{p.category}</td>
              <td className="p-3">{p.quote_only ? "Quote only" : money(p.price)}</td>
              <td className="p-3">{p.quote_only ? "—" : (
                <form action={adjustStock.bind(null, p.id)} className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`s${p.id}`}>Stock for {p.name}</label>
                  <input id={`s${p.id}`} name="stock" type="number" min="0" defaultValue={p.stock} className="input !w-24 !py-1.5" />
                  <button className="text-sm font-medium text-navy underline">Set</button></form>)}</td>
              <td className="p-3">{p.active ? "Active" : "Hidden"}</td>
            </tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
