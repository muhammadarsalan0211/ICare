import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser, can } from "@/lib/auth.js";
import { canView } from "@/lib/access.js";
import { getQuote, QUOTE_STATUS } from "@/lib/quotes.js";
import { money, dateFmt } from "@/lib/format.js";
import QuoteActions from "@/components/QuoteActions.jsx";

export const metadata = { title: "Quotation", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function QuotePage({ params, searchParams }) {
  const { ref } = await params;
  const sp = await searchParams;
  const email = typeof sp.e === "string" ? sp.e : "";
  const q = getQuote(ref);
  const user = await getUser();
  if (!canView(q, user, email)) notFound();
  const showPrices = q.status !== "requested" && q.priced;
  const pdfHref = `/quote/${q.ref}/pdf${email ? `?e=${encodeURIComponent(email)}` : ""}`;

  return (
    <div className="container-x max-w-4xl py-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-muted">Quotation</p>
      <h1 className="h-section mt-1">{q.ref}</h1>
      <p className="mt-2 text-muted">{QUOTE_STATUS[q.status]} · requested {dateFmt(q.created_at)} · revision {q.revision}{q.valid_until && q.status === "quoted" ? ` · valid until ${dateFmt(q.valid_until)}` : ""}</p>
      {q.status === "requested" && <p className="mt-4 rounded bg-surface p-4 text-sm">We have your request and are preparing your quotation. Reload this page (or open it from your account) to see updates.</p>}
      {q.status === "converted" && q.order_ref && <p className="mt-4 rounded bg-surface p-4 text-sm">Converted to order <strong>{q.order_ref}</strong>. Our team will contact you about payment and delivery.</p>}

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-sm">
          <thead className="bg-surface text-left text-navy"><tr><th className="p-3">Item</th><th className="p-3 text-right">Qty</th><th className="p-3 text-right">Unit</th><th className="p-3 text-right">Amount</th></tr></thead>
          <tbody>
            {q.items.map((i) => (
              <tr key={i.id} className="border-t border-line"><td className="p-3">{i.name}<span className="block text-xs text-muted">{i.sku}</span></td><td className="p-3 text-right">{i.qty}</td>
                <td className="p-3 text-right">{showPrices ? money(i.unit_price) : "TBC"}</td><td className="p-3 text-right">{showPrices ? money(i.unit_price * i.qty) : "TBC"}</td></tr>
            ))}
            {!q.items.length && <tr><td colSpan="4" className="p-3 text-muted">No catalogue items. Our team will itemise from your project description.</td></tr>}
          </tbody>
          {showPrices && (
            <tfoot className="border-t border-line text-sm"><tr><td colSpan="3" className="p-2 text-right">Subtotal</td><td className="p-2 text-right">{money(q.totals.subtotal)}</td></tr>
              {q.totals.discount > 0 && <tr><td colSpan="3" className="p-2 text-right">Discount</td><td className="p-2 text-right">−{money(q.totals.discount)}</td></tr>}
              <tr><td colSpan="3" className="p-2 text-right">Shipping</td><td className="p-2 text-right">{money(q.totals.shipping)}</td></tr>
              {q.totals.tax > 0 && <tr><td colSpan="3" className="p-2 text-right">Tax</td><td className="p-2 text-right">{money(q.totals.tax)}</td></tr>}
              <tr className="font-bold text-navy"><td colSpan="3" className="p-3 text-right">Total</td><td className="p-3 text-right">{money(q.totals.total)}</td></tr></tfoot>
          )}
        </table>
      </div>
      {q.notes && <p className="mt-4 text-sm"><strong className="text-navy">Notes from our team:</strong> {q.notes}</p>}
      {q.project && <p className="mt-2 text-sm"><strong className="text-navy">Your project:</strong> {q.project}</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        {showPrices && <a href={pdfHref} className="btn-outline">Download PDF</a>}
        {can(user, "quotes") && <Link href={`/admin/quotes/${q.ref}`} className="btn-primary">Edit in admin</Link>}
      </div>

      {q.status === "quoted" && <QuoteActions qref={q.ref} email={email || user?.email || ""} expired={q.expired} />}

      {q.revisions.length > 0 && (
        <section className="mt-10" aria-labelledby="hist">
          <h2 id="hist" className="text-lg font-bold text-navy">Revision history</h2>
          <ol className="mt-3 space-y-2 text-sm">
            {q.revisions.map((r) => <li key={r.id} className="card p-3">Revision {r.revision} · {dateFmt(r.created_at)} · total {money(r.snapshot.totals.total)}{r.note ? <span className="text-muted"> — {r.note}</span> : null}</li>)}
          </ol>
        </section>
      )}
    </div>
  );
}
