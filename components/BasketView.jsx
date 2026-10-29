"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useBaskets } from "./CartProvider.jsx";
import { lookupProducts } from "@/app/actions/shop.js";
import { computeTotals } from "@/lib/pricing.js";
import { money } from "@/lib/format.js";
import Img from "./Img.jsx";
import ProductArt from "./ProductArt.jsx";

// Shared hook: joins the local {id, qty} list with live catalogue rows.
export function useBasketLines(kind) {
  const b = useBaskets();
  const list = b[kind];
  const key = list.map((i) => i.id).sort().join(",");
  const [rows, setRows] = useState(null);
  useEffect(() => {
    if (!b.ready) return;
    let live = true;
    if (!key) return;
    lookupProducts(key.split(",")).then((r) => live && setRows(r));
    return () => { live = false; };
  }, [key, b.ready]);
  const lines = useMemo(() => {
    if (!b.ready) return null;
    if (!key) return [];
    if (!rows) return null;
    const m = new Map(rows.map((r) => [r.id, r]));
    return list.filter((i) => m.has(i.id)).map((i) => ({ ...m.get(i.id), qty: i.qty }));
  }, [rows, list, key, b.ready]);
  return { ...b, list, lines };
}

export default function BasketView({ kind }) {
  const { lines, setQty, remove, ready } = useBasketLines(kind);
  const isCart = kind === "cart";
  if (!ready || lines === null) return <p className="py-10 text-muted" role="status">Loading…</p>;
  if (!lines.length)
    return (
      <div className="card p-10 text-center">
        <p className="font-semibold text-navy">Your {isCart ? "cart" : "quote list"} is empty.</p>
        <Link href="/shop" className="btn-primary mt-4">Browse products</Link>
      </div>
    );

  const payable = lines.filter((l) => !l.quote_only && l.price != null);
  const quoteOnly = lines.filter((l) => l.quote_only || l.price == null);
  const t = computeTotals(payable.map((l) => ({ unit_price: l.price, qty: l.qty })));

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <ul className="space-y-3">
        {lines.map((l) => (
          <li key={l.id} className="card flex gap-4 p-3 sm:p-4">
            <div className="hidden aspect-[4/3] w-28 shrink-0 overflow-hidden rounded bg-white sm:block"><Img src={l.image} alt={l.name} className="h-full w-full object-contain p-1" fallback={<ProductArt category={l.category_slug} className="h-full w-full" />} /></div>
            <div className="min-w-0 flex-1">
              <Link href={`/product/${l.slug}`} className="font-semibold text-navy hover:underline">{l.name}</Link>
              <p className="text-xs text-muted">SKU {l.sku}</p>
              <p className="mt-1 text-sm">{money(l.price)}{l.quote_only && " (quotation)"}</p>
              {isCart && !l.quote_only && l.stock < l.qty && <p className="mt-1 text-sm text-danger" role="alert">Only {l.stock} in stock.</p>}
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <label className="sr-only" htmlFor={`q${l.id}`}>Quantity for {l.name}</label>
                <input id={`q${l.id}`} type="number" min="1" max="9999" value={l.qty} onChange={(e) => setQty(kind, l.id, Math.floor(Number(e.target.value)) || 1)} className="input !w-20" />
                <button type="button" onClick={() => remove(kind, l.id)} className="text-sm font-medium text-danger hover:underline">Remove</button>
              </div>
            </div>
            <p className="shrink-0 text-right font-semibold text-navy">{l.price != null && !l.quote_only ? money(l.price * l.qty) : "—"}</p>
          </li>
        ))}
      </ul>

      <aside className="card h-fit space-y-3 p-5" aria-label="Summary">
        <h2 className="text-lg font-bold text-navy">Summary</h2>
        {isCart ? (
          <>
            {quoteOnly.length > 0 && <p className="rounded bg-surface p-3 text-sm text-muted">{quoteOnly.length} item(s) are sold by quotation and cannot be bought in the cart. Remove them and add to a quote.</p>}
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(t.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Shipping</dt><dd>{money(t.shipping)}</dd></div>
              {t.tax > 0 && <div className="flex justify-between"><dt>Tax</dt><dd>{money(t.tax)}</dd></div>}
              <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-navy"><dt>Total</dt><dd>{money(t.total)}</dd></div>
            </dl>
            <p className="text-xs text-muted">Final prices and stock are re-checked when you place the order.</p>
            {quoteOnly.length === 0 && payable.length > 0 ? <Link href="/checkout" className="btn-primary w-full">Checkout</Link> : <button className="btn-primary w-full" disabled>Checkout</button>}
          </>
        ) : (
          <>
            <p className="text-sm text-muted">Prices on quotation items are confirmed by our team. You will receive a formal quotation you can accept, decline or ask us to revise.</p>
            <Link href="/quote/new" className="btn-primary w-full">Continue to request</Link>
          </>
        )}
      </aside>
    </div>
  );
}
