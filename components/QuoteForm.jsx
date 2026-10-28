"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useBasketLines } from "./BasketView.jsx";
import { submitQuote } from "@/app/actions/shop.js";

export default function QuoteForm({ user }) {
  const { lines, list, clear, ready } = useBasketLines("quote");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  if (!ready || lines === null) return <p className="py-10 text-muted" role="status">Loading…</p>;

  function submit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError("");
    start(async () => {
      const r = await submitQuote({ items: list, details: Object.fromEntries(["name", "email", "phone", "company", "type", "project"].map((k) => [k, fd.get(k)])) });
      if (r?.error) return setError(r.error);
      clear("quote");
      router.push(`/quote/${r.ref}?e=${encodeURIComponent(r.email)}`);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_20rem]" noValidate>
      <fieldset className="card grid gap-4 p-5 sm:grid-cols-2">
        <legend className="px-1 text-lg font-bold text-navy">Your details</legend>
        <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required autoComplete="name" defaultValue={user?.name} className="input" /></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" defaultValue={user?.email} className="input" /></div>
        <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" required autoComplete="tel" defaultValue={user?.phone} className="input" /></div>
        <div><label className="label" htmlFor="company">Company (optional)</label><input id="company" name="company" autoComplete="organization" defaultValue={user?.company} className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="type">Project type</label>
          <select id="type" name="type" className="input"><option value="residential">Residential</option><option value="commercial">Commercial</option><option value="industrial">Industrial</option></select></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="project">Project details</label>
          <textarea id="project" name="project" rows={5} className="input" placeholder="Location, approximate monthly bill or load, roof type, timeline, anything else we should know." /></div>
      </fieldset>
      <aside className="card h-fit space-y-3 p-5" aria-label="Quote contents">
        <h2 className="text-lg font-bold text-navy">Items ({lines.length})</h2>
        {lines.length ? <ul className="space-y-1 text-sm">{lines.map((l) => <li key={l.id}>{l.qty} × {l.name}</li>)}</ul> : <p className="text-sm text-muted">No items yet. You can still describe your project.</p>}
        <Link href="/shop" className="text-sm font-medium text-navy underline">Add more products</Link>
        {error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-danger">{error}</p>}
        <button className="btn-primary w-full" disabled={pending}>{pending ? "Sending…" : "Submit request"}</button>
        <p className="text-xs text-muted">This is a request, not an order. We will send a formal quotation.</p>
      </aside>
    </form>
  );
}
