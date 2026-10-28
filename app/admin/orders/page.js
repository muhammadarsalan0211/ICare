import Link from "next/link";
import { db } from "@/lib/db.js";
import { requirePerm } from "@/lib/auth.js";
import { updateOrder } from "@/app/actions/admin.js";
import { money, dateFmt } from "@/lib/format.js";

export const metadata = { title: "Orders" };

const S = ["placed", "confirmed", "packed", "shipped", "delivered", "cancelled"];
const P = ["pending", "paid", "failed", "refunded"];

export default async function AdminOrders() {
  await requirePerm("orders");
  const orders = db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 100").all();
  return (
    <div>
      <h1 className="h-section">Orders</h1>
      {!orders.length && <p className="mt-4 text-muted">No orders yet.</p>}
      <ul className="mt-5 space-y-3">
        {orders.map((o) => (
          <li key={o.id} className="card p-4">
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <Link href={`/order/${o.ref}`} className="font-semibold text-navy underline">{o.ref}</Link>
              <span>{o.name} · {o.email} · {o.phone}</span><span>{dateFmt(o.created_at)} · {money(o.total)} · {o.payment_method}</span>
            </div>
            <form action={updateOrder.bind(null, o.id)} className="mt-3 flex flex-wrap items-end gap-3">
              <div><label className="label" htmlFor={`st${o.id}`}>Status</label><select id={`st${o.id}`} name="status" defaultValue={o.status} className="input">{S.map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="label" htmlFor={`ps${o.id}`}>Payment</label><select id={`ps${o.id}`} name="payment_status" defaultValue={o.payment_status} className="input">{P.map((s) => <option key={s}>{s}</option>)}</select></div>
              <div className="min-w-40 flex-1"><label className="label" htmlFor={`tr${o.id}`}>Tracking</label><input id={`tr${o.id}`} name="tracking" defaultValue={o.tracking || ""} className="input" /></div>
              <button className="btn-primary">Update</button>
            </form>
          </li>))}
      </ul>
    </div>
  );
}
