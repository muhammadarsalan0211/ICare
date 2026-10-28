"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useBasketLines } from "./BasketView.jsx";
import { placeOrder } from "@/app/actions/shop.js";
import { computeTotals } from "@/lib/pricing.js";
import { money } from "@/lib/format.js";

export default function CheckoutForm({ user, methods }) {
  const { lines, list, clear, ready } = useBasketLines("cart");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [idem] = useState(() => crypto.randomUUID());

  if (!ready || lines === null) return <p className="py-10 text-muted" role="status">Loading…</p>;
  const payable = lines.filter((l) => !l.quote_only && l.price != null);
  if (!lines.length || payable.length !== lines.length)
    return <div className="card p-10 text-center"><p className="font-semibold text-navy">Your cart needs attention before checkout.</p><Link href="/cart" className="btn-primary mt-4">Back to cart</Link></div>;
  const t = computeTotals(payable.map((l) => ({ unit_price: l.price, qty: l.qty })));

  function submit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError("");
    start(async () => {
      const r = await placeOrder({
        items: list, idem, payment: fd.get("payment"),
        customer: Object.fromEntries(["name", "email", "phone", "address", "city"].map((k) => [k, fd.get(k)])),
      });
      if (r?.error) return setError(r.error);
      clear("cart");
      router.push(`/order/${r.ref}?e=${encodeURIComponent(r.email)}`);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_22rem]" noValidate>
      <div className="space-y-6">
        <fieldset className="card grid gap-4 p-5 sm:grid-cols-2">
          <legend className="px-1 text-lg font-bold text-navy">Delivery details</legend>
          <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required autoComplete="name" defaultValue={user?.name} className="input" /></div>
          <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" defaultValue={user?.email} className="input" /></div>
          <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" required autoComplete="tel" defaultValue={user?.phone} className="input" /></div>
          <div><label className="label" htmlFor="city">City</label><input id="city" name="city" required autoComplete="address-level2" className="input" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="address">Address</label><textarea id="address" name="address" required rows={3} autoComplete="street-address" className="input" /></div>
        </fieldset>
        <fieldset className="card space-y-3 p-5">
          <legend className="px-1 text-lg font-bold text-navy">Payment</legend>
          {methods.map((m, i) => (
            <label key={m.id} className="flex cursor-pointer gap-3 rounded-md border border-line p-3 has-[:checked]:border-navy has-[:checked]:bg-surface">
              <input type="radio" name="payment" value={m.id} defaultChecked={i === 0} className="mt-1" />
              <span><span className="block font-semibold text-navy">{m.label}</span><span className="text-sm text-muted">{m.note}</span></span>
            </label>
          ))}
          <p className="text-xs text-muted">Online card payments are not enabled on this store.</p>
        </fieldset>
      </div>
      <aside className="card h-fit space-y-3 p-5" aria-label="Order summary">
        <h2 className="text-lg font-bold text-navy">Order summary</h2>
        <ul className="space-y-1 text-sm">{lines.map((l) => <li key={l.id} className="flex justify-between gap-2"><span>{l.qty} × {l.name}</span><span>{money(l.price * l.qty)}</span></li>)}</ul>
        <dl className="space-y-1 border-t border-line pt-3 text-sm">
          <div className="flex justify-between"><dt>Shipping</dt><dd>{money(t.shipping)}</dd></div>
          {t.tax > 0 && <div className="flex justify-between"><dt>Tax</dt><dd>{money(t.tax)}</dd></div>}
          <div className="flex justify-between text-base font-bold text-navy"><dt>Total</dt><dd>{money(t.total)}</dd></div>
        </dl>
        {error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-danger">{error}</p>}
        <button className="btn-primary w-full" disabled={pending}>{pending ? "Placing order…" : "Place order"}</button>
      </aside>
    </form>
  );
}
