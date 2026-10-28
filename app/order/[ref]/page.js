import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db.js";
import { getUser } from "@/lib/auth.js";
import { canView } from "@/lib/access.js";
import { money, dateFmt } from "@/lib/format.js";
import { PAYMENT_METHODS } from "@/lib/config.js";

export const metadata = { title: "Order", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params, searchParams }) {
  const { ref } = await params;
  const sp = await searchParams;
  const o = db.prepare("SELECT * FROM orders WHERE ref=?").get(ref);
  if (!canView(o, await getUser(), typeof sp.e === "string" ? sp.e : "")) notFound();
  const items = db.prepare("SELECT * FROM order_items WHERE order_id=?").all(o.id);
  const method = PAYMENT_METHODS.find((m) => m.id === o.payment_method);
  return (
    <div className="container-x max-w-3xl py-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-ok">Order received</p>
      <h1 className="h-section mt-1">Thank you, {o.name.split(" ")[0]}.</h1>
      <p className="mt-2 text-muted">Order <strong className="text-navy">{o.ref}</strong> · placed {dateFmt(o.created_at)} · status: {o.status} · payment: {o.payment_status}</p>
      <div className="card mt-6 divide-y divide-line">
        {items.map((i) => <div key={i.id} className="flex justify-between gap-4 p-4 text-sm"><span>{i.qty} × {i.name} <span className="text-muted">({i.sku})</span></span><span>{money(i.unit_price * i.qty)}</span></div>)}
        <dl className="space-y-1 p-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(o.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{money(o.shipping)}</dd></div>
          {o.tax > 0 && <div className="flex justify-between"><dt>Tax</dt><dd>{money(o.tax)}</dd></div>}
          <div className="flex justify-between text-base font-bold text-navy"><dt>Total</dt><dd>{money(o.total)}</dd></div>
        </dl>
      </div>
      <div className="card mt-4 p-4 text-sm">
        <p><strong className="text-navy">Payment:</strong> {method?.label}. {method?.note}</p>
        <p className="mt-2"><strong className="text-navy">Deliver to:</strong> {o.name}, {o.address}, {o.city} · {o.phone}</p>
        {o.tracking && <p className="mt-2"><strong className="text-navy">Tracking:</strong> {o.tracking}</p>}
      </div>
      <p className="mt-4 text-xs text-muted">Keep this order reference. Transactional email is not configured in this deployment, so please save or print this page.</p>
      <Link href="/shop" className="btn-primary mt-6">Continue shopping</Link>
    </div>
  );
}
