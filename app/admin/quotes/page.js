import Link from "next/link";
import { db } from "@/lib/db.js";
import { requirePerm } from "@/lib/auth.js";
import { QUOTE_STATUS } from "@/lib/quotes.js";
import { dateFmt } from "@/lib/format.js";

export const metadata = { title: "Quotations" };

export default async function AdminQuotes() {
  await requirePerm("quotes");
  const rows = db.prepare("SELECT ref,name,company,status,revision,created_at FROM quotes ORDER BY CASE status WHEN 'requested' THEN 0 WHEN 'revision_requested' THEN 0 WHEN 'accepted' THEN 1 ELSE 2 END, id DESC LIMIT 200").all();
  return (
    <div>
      <h1 className="h-section">Quotations</h1>
      {!rows.length && <p className="mt-4 text-muted">No quotation requests yet.</p>}
      <ul className="mt-5 space-y-2">{rows.map((q) => (
        <li key={q.ref}><Link href={`/admin/quotes/${q.ref}`} className="card flex flex-wrap justify-between gap-2 p-3 text-sm hover:border-navy"><span className="font-semibold text-navy">{q.ref}</span><span>{q.name}{q.company ? ` · ${q.company}` : ""} · {dateFmt(q.created_at)} · {QUOTE_STATUS[q.status]} · rev {q.revision}</span></Link></li>))}</ul>
    </div>
  );
}
