import Link from "next/link";
import { db } from "@/lib/db.js";
import { getDb } from "@/lib/mongo.js";
import { money, dateFmt } from "@/lib/format.js";

export const metadata = { title: "Dashboard" };

export default async function AdminHome() {
  const one = (sql, ...a) => db.prepare(sql).get(...a);
  const stats = {
    orders: one("SELECT COUNT(*) c FROM orders").c,
    revenue: one("SELECT COALESCE(SUM(total),0) s FROM orders WHERE payment_status='paid' AND status!='cancelled'").s,
    pending: one("SELECT COALESCE(SUM(total),0) s FROM orders WHERE payment_status='pending' AND status!='cancelled'").s,
    openQuotes: one("SELECT COUNT(*) c FROM quotes WHERE status IN ('requested','revision_requested')").c,
    customers: one("SELECT COUNT(*) c FROM users WHERE role='customer'").c,
  };
  const low = (await (await getDb()).collection("products").find({ quote_only: { $ne: true }, active: { $ne: false }, stock: { $lte: 5 } }).sort({ stock: 1 }).limit(8).toArray()).map((p) => ({ id: p._id, sku: p.sku, name: p.name, stock: p.stock }));
  const recent = db.prepare("SELECT ref,name,total,status,created_at FROM orders ORDER BY id DESC LIMIT 6").all();
  const byStatus = db.prepare("SELECT status, COUNT(*) c FROM orders GROUP BY status").all();
  const top = db.prepare("SELECT name, SUM(qty) q FROM order_items GROUP BY name ORDER BY q DESC LIMIT 5").all();
  const cards = [["Orders", stats.orders], ["Paid revenue", money(stats.revenue)], ["Awaiting payment", money(stats.pending)], ["Quotes to action", stats.openQuotes], ["Customers", stats.customers]];
  return (
    <div className="space-y-8">
      <h1 className="h-section">Dashboard</h1>
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([k, v]) => <div key={k} className="card p-4"><dt className="text-sm text-muted">{k}</dt><dd className="mt-1 text-2xl font-bold text-navy">{v}</dd></div>)}
      </dl>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-4"><h2 className="font-bold text-navy">Recent orders</h2>
          {recent.length ? <ul className="mt-2 divide-y divide-line text-sm">{recent.map((o) => <li key={o.ref} className="flex flex-wrap justify-between gap-2 py-2"><Link className="font-medium text-navy underline" href={`/order/${o.ref}`}>{o.ref}</Link><span>{o.name} · {dateFmt(o.created_at)} · {o.status} · {money(o.total)}</span></li>)}</ul> : <p className="mt-2 text-sm text-muted">No orders yet.</p>}</section>
        <section className="card p-4"><h2 className="font-bold text-navy">Low stock (≤5)</h2>
          {low.length ? <ul className="mt-2 divide-y divide-line text-sm">{low.map((p) => <li key={p.id} className="flex justify-between gap-2 py-2"><Link className="underline" href={`/admin/products/${p.id}`}>{p.name}</Link><span className={p.stock === 0 ? "font-semibold text-danger" : "text-warn"}>{p.stock} left</span></li>)}</ul> : <p className="mt-2 text-sm text-muted">All tracked products are stocked.</p>}</section>
        <section className="card p-4"><h2 className="font-bold text-navy">Orders by status</h2>
          {byStatus.length ? <ul className="mt-2 text-sm">{byStatus.map((s) => <li key={s.status} className="flex justify-between py-1"><span className="capitalize">{s.status}</span><span>{s.c}</span></li>)}</ul> : <p className="mt-2 text-sm text-muted">No data yet.</p>}</section>
        <section className="card p-4"><h2 className="font-bold text-navy">Top products (units sold)</h2>
          {top.length ? <ul className="mt-2 text-sm">{top.map((t) => <li key={t.name} className="flex justify-between gap-2 py-1"><span>{t.name}</span><span>{t.q}</span></li>)}</ul> : <p className="mt-2 text-sm text-muted">No sales yet.</p>}</section>
      </div>
    </div>
  );
}
