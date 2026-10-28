import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth.js";
import { getQuote, QUOTE_STATUS } from "@/lib/quotes.js";
import QuoteEditor from "@/components/QuoteEditor.jsx";

export const metadata = { title: "Edit quotation" };

export default async function AdminQuote({ params }) {
  await requirePerm("quotes");
  const q = getQuote((await params).ref);
  if (!q) notFound();
  return (
    <div>
      <h1 className="h-section">{q.ref}</h1>
      <p className="mt-1 text-muted">{QUOTE_STATUS[q.status]} · revision {q.revision} · <Link className="underline" href={`/quote/${q.ref}`}>customer view</Link></p>
      <div className="card mt-4 p-4 text-sm">
        <p><strong className="text-navy">Customer:</strong> {q.name} · {q.email} · {q.phone}{q.company ? ` · ${q.company}` : ""} · {q.customer_type}</p>
        {q.project && <p className="mt-2"><strong className="text-navy">Project:</strong> {q.project}</p>}
        {q.customer_note && <p className="mt-2"><strong className="text-navy">Customer note:</strong> {q.customer_note}</p>}
      </div>
      <div className="mt-5"><QuoteEditor quote={{ ...q, revisions: undefined, totals: undefined }} /></div>
      {q.items.length === 0 && <p className="mt-3 text-sm text-warn">This request has no catalogue items; line items cannot be added in this version. Ask the customer to add products, or create the quotation from the project description off-system.</p>}
    </div>
  );
}
