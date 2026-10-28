"use client";
import { useState } from "react";
import Link from "next/link";
import { useBaskets } from "./CartProvider.jsx";

export default function AddButtons({ product, compact = false, onDark = false }) {
  const { add } = useBaskets();
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");
  const direct = !product.quote_only && product.price != null && product.stock > 0;
  const quoteOnly = !!product.quote_only;
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 2200); };
  const primary = onDark ? "btn-accent" : "btn-primary";

  return (
    <div className="space-y-2">
      {!compact && (
        <div className="flex items-center gap-3">
          <label htmlFor="qty" className="label !mb-0">Quantity</label>
          <input id="qty" type="number" min={1} max={9999} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(9999, parseInt(e.target.value) || 1)))} className="input !w-24" />
        </div>
      )}
      <div className={compact ? "flex w-full gap-2" : "flex flex-wrap gap-3"}>
        {direct && <button type="button" className={`${primary} flex-1`} onClick={() => { add("cart", product.id, compact ? 1 : qty); flash("Added to cart"); }}>Add to cart</button>}
        {!direct && !quoteOnly && <button type="button" disabled className="btn flex-1 bg-surface text-muted">Out of stock</button>}
        <button type="button" className={`${quoteOnly ? primary : onDark ? "btn-ghost-light" : "btn-outline"} flex-1`} onClick={() => { add("quote", product.id, compact ? 1 : qty); flash("Added to quote"); }}>Add to quote</button>
      </div>
      <p role="status" aria-live="polite" className={`text-sm ${onDark ? "text-accent-300" : "text-ok"} ${compact ? "" : "min-h-5"}`}>
        {msg}{msg && <> — <Link className="underline" href={msg.includes("quote") ? "/quote" : "/cart"}>view</Link></>}
      </p>
    </div>
  );
}
