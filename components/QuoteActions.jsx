"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { respondQuote } from "@/app/actions/quotes.js";

export default function QuoteActions({ qref, email, expired }) {
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  const go = (d) => start(async () => {
    const r = await respondQuote(qref, email, d, note);
    if (r?.error) setMsg(r.error); else router.refresh();
  });
  return (
    <section className="card mt-6 space-y-3 p-5" aria-labelledby="respond">
      <h2 id="respond" className="text-lg font-bold text-navy">Your response</h2>
      {expired && <p className="rounded bg-amber-50 p-3 text-sm text-warn">This quotation has passed its validity date. You can still ask us to revise it.</p>}
      <label className="label" htmlFor="note">Note (optional, required context for a revision)</label>
      <textarea id="note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="input" maxLength={1000} />
      {msg && <p role="alert" className="text-sm text-danger">{msg}</p>}
      <div className="flex flex-wrap gap-3">
        <button className="btn-primary" disabled={pending || expired} onClick={() => go("accept")}>Accept quotation</button>
        <button className="btn-outline" disabled={pending} onClick={() => go("revise")}>Request revision</button>
        <button className="btn border border-danger text-danger hover:bg-danger hover:text-white" disabled={pending} onClick={() => go("reject")}>Decline</button>
      </div>
    </section>
  );
}
