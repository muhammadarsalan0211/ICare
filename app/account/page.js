import Link from "next/link";
import { db } from "@/lib/db.js";
import { requireUser, isStaff } from "@/lib/auth.js";
import { logout } from "@/app/actions/auth.js";
import { QUOTE_STATUS } from "@/lib/quotes.js";
import { money, dateFmt } from "@/lib/format.js";

export const metadata = { title: "My account", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Account() {
  const u = await requireUser();
  const orders = db.prepare("SELECT ref,status,payment_status,total,created_at FROM orders WHERE user_id=? OR email=? ORDER BY id DESC LIMIT 50").all(u.id, u.email);
  const quotes = db.prepare("SELECT ref,status,revision,created_at FROM quotes WHERE user_id=? OR email=? ORDER BY id DESC LIMIT 50").all(u.id, u.email);
  return (
    <div className="container-x py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="h-section">Hello, {u.name.split(" ")[0]}</h1><p className="text-muted">{u.email}{u.company ? ` · ${u.company}` : ""}</p></div>
        <div className="flex gap-2">
          {isStaff(u) && <Link href="/admin" className="btn-primary">Admin</Link>}
          <form action={logout}><button className="btn-outline">Sign out</button></form>
        </div>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="o"><h2 id="o" className="text-xl font-bold text-navy">Orders</h2>
          {orders.length ? <ul className="mt-3 space-y-2">{orders.map((o) => (
            <li key={o.ref}><Link href={`/order/${o.ref}`} className="card flex flex-wrap justify-between gap-2 p-3 text-sm hover:border-navy"><span className="font-semibold text-navy">{o.ref}</span><span>{dateFmt(o.created_at)} · {o.status} · {money(o.total)}</span></Link></li>))}</ul>
            : <p className="mt-3 text-muted">No orders yet. <Link href="/shop" className="underline">Start shopping</Link></p>}
        </section>
        <section aria-labelledby="q"><h2 id="q" className="text-xl font-bold text-navy">Quotations</h2>
          {quotes.length ? <ul className="mt-3 space-y-2">{quotes.map((q) => (
            <li key={q.ref}><Link href={`/quote/${q.ref}`} className="card flex flex-wrap justify-between gap-2 p-3 text-sm hover:border-navy"><span className="font-semibold text-navy">{q.ref}</span><span>{dateFmt(q.created_at)} · {QUOTE_STATUS[q.status]} · rev {q.revision}</span></Link></li>))}</ul>
            : <p className="mt-3 text-muted">No quotations yet. <Link href="/quote/new" className="underline">Request one</Link></p>}
        </section>
      </div>
    </div>
  );
}
