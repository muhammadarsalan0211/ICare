import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";
import { getProduct, searchProducts } from "@/lib/catalog.js";
import { money } from "@/lib/format.js";

export const metadata = { title: "Compare products" };
export const dynamic = "force-dynamic";

export default async function Compare({ searchParams }) {
  const sp = await searchParams;
  const slugs = [].concat(sp.p || []).map(String).filter(Boolean).slice(0, 4);
  const items = (await Promise.all(slugs.map((s) => getProduct(String(s))))).filter(Boolean);
  const all = (await searchProducts({ pageSize: 100, withPackages: true })).items;
  const keys = [...new Set(items.flatMap((p) => Object.keys(p.specs)))];
  const qs = (list) => `/compare?${list.map((s) => `p=${encodeURIComponent(s)}`).join("&")}`;
  return (
    <>
      <PageHeader eyebrow="Decide" title={"Compare products"}></PageHeader>
      <div className="container-x py-12">
      <form action="/compare" className="mt-4 flex flex-wrap items-end gap-3">
        {items.map((p) => <input key={p.slug} type="hidden" name="p" value={p.slug} />)}
        <div><label className="label" htmlFor="add">Add a product (up to 4)</label>
          <select id="add" name="p" className="input" disabled={items.length >= 4}><option value="">Choose…</option>{all.filter((p) => !slugs.includes(p.slug)).map((p) => <option key={p.id} value={p.slug}>{p.name}</option>)}</select></div>
        <button className="btn-primary" disabled={items.length >= 4}>Add</button>
      </form>
      {items.length === 0 ? <p className="mt-6 text-muted">Pick products above to compare their specifications.</p> : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[32rem] text-sm">
            <thead className="bg-surface text-left"><tr><th className="p-3"><span className="sr-only">Specification</span></th>{items.map((p) => (
              <th key={p.slug} className="p-3 align-top"><Link href={`/product/${p.slug}`} className="text-navy underline">{p.name}</Link><span className="block font-normal text-muted">{money(p.price)}</span>
                <Link href={qs(slugs.filter((s) => s !== p.slug))} className="text-xs font-medium text-danger">Remove</Link></th>))}</tr></thead>
            <tbody>{keys.map((k) => <tr key={k} className="border-t border-line"><th scope="row" className="p-3 text-left font-medium text-navy">{k}</th>{items.map((p) => <td key={p.slug} className="p-3">{p.specs[k] ?? "—"}</td>)}</tr>)}
              <tr className="border-t border-line"><th scope="row" className="p-3 text-left font-medium text-navy">Warranty</th>{items.map((p) => <td key={p.slug} className="p-3">{p.warranty || "—"}</td>)}</tr></tbody>
          </table>
        </div>
      )}
    </div>
    </>
  );
}
