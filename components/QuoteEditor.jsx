"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveQuote, convertQuote } from "@/app/actions/quotes.js";
import { computeTotals } from "@/lib/pricing.js";
import { money } from "@/lib/format.js";

export default function QuoteEditor({ quote }) {
  const q = quote;
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const [items, setItems] = useState(q.items.map((i) => ({ id: i.id, name: i.name, sku: i.sku, qty: i.qty, unit_price: i.unit_price ?? "" })));
  const [f, setF] = useState({ discount: q.discount, shipping: q.shipping, tax_rate: q.tax_rate, valid_until: q.valid_until || "", notes: q.notes || "" });
  const closed = ["accepted", "converted", "rejected"].includes(q.status);
  const t = computeTotals(items.map((i) => ({ unit_price: Number(i.unit_price) || 0, qty: Number(i.qty) || 0 })), { discount: Number(f.discount) || 0, shipping: Number(f.shipping) || 0, taxRate: Number(f.tax_rate) || 0 });
  const setItem = (id, k, v) => setItems((l) => l.map((i) => (i.id === id ? { ...i, [k]: v } : i)));

  const run = (fn) => start(async () => {
    const r = await fn();
    if (r?.error) setMsg(r.error); else { setMsg(r?.orderRef ? `Created order ${r.orderRef}.` : "Saved."); router.refresh(); }
  });
  const save = (send) => run(() => saveQuote(q.ref, { ...f, items }, send));

  return (
    <div className="space-y-5">
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[34rem] text-sm">
          <thead className="bg-surface text-left text-navy"><tr><th className="p-3">Item</th><th className="p-3">Qty</th><th className="p-3">Unit price (PKR)</th><th className="p-3 text-right">Amount</th></tr></thead>
          <tbody>{items.map((i) => (
            <tr key={i.id} className="border-t border-line">
              <td className="p-3">{i.name}<span className="block text-xs text-muted">{i.sku}</span></td>
              <td className="p-3"><label className="sr-only" htmlFor={`q${i.id}`}>Quantity</label><input id={`q${i.id}`} disabled={closed} type="number" min="1" value={i.qty} onChange={(e) => setItem(i.id, "qty", e.target.value)} className="input !w-20" /></td>
              <td className="p-3"><label className="sr-only" htmlFor={`p${i.id}`}>Unit price</label><input id={`p${i.id}`} disabled={closed} type="number" min="0" value={i.unit_price} onChange={(e) => setItem(i.id, "unit_price", e.target.value)} className="input !w-32" /></td>
              <td className="p-3 text-right">{money((Number(i.unit_price) || 0) * (Number(i.qty) || 0))}</td>
            </tr>))}</tbody>
        </table>
      </div>
      <div className="card grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div><label className="label" htmlFor="discount">Discount (PKR)</label><input id="discount" disabled={closed} type="number" min="0" value={f.discount} onChange={(e) => setF({ ...f, discount: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="shipping">Shipping (PKR)</label><input id="shipping" disabled={closed} type="number" min="0" value={f.shipping} onChange={(e) => setF({ ...f, shipping: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="tax">Tax rate (0–1, e.g. 0.18)</label><input id="tax" disabled={closed} type="number" min="0" max="1" step="0.01" value={f.tax_rate} onChange={(e) => setF({ ...f, tax_rate: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="valid">Valid until</label><input id="valid" disabled={closed} type="date" value={f.valid_until} onChange={(e) => setF({ ...f, valid_until: e.target.value })} className="input" /></div>
        <div className="sm:col-span-2 lg:col-span-4"><label className="label" htmlFor="notes">Notes shown to customer</label><textarea id="notes" disabled={closed} rows={3} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} className="input" /></div>
      </div>
      <p className="text-right text-lg font-bold text-navy">Total: {money(t.total)}</p>
      {msg && <p role="status" className="text-sm text-muted">{msg}</p>}
      <div className="flex flex-wrap gap-3">
        {!closed && <><button className="btn-outline" disabled={pending} onClick={() => save(false)}>Save draft</button>
          <button className="btn-primary" disabled={pending} onClick={() => save(true)}>{q.status === "quoted" ? "Re-issue quotation" : "Issue quotation"}</button></>}
        {q.status === "accepted" && <button className="btn-accent" disabled={pending} onClick={() => run(() => convertQuote(q.ref))}>Convert to order</button>}
      </div>
    </div>
  );
}
