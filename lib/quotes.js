import { db } from "./db.js";
import { computeTotals } from "./pricing.js";

export const QUOTE_STATUS = {
  requested: "Requested",
  quoted: "Quotation issued",
  revision_requested: "Revision requested",
  accepted: "Accepted",
  rejected: "Declined",
  converted: "Converted to order",
};

export function getQuote(ref) {
  const q = db.prepare("SELECT * FROM quotes WHERE ref=?").get(ref);
  if (!q) return null;
  const items = db.prepare("SELECT * FROM quote_items WHERE quote_id=? ORDER BY id").all(q.id);
  const priced = items.every((i) => i.unit_price != null);
  const totals = computeTotals(items.map((i) => ({ unit_price: i.unit_price ?? 0, qty: i.qty })), {
    discount: q.discount, shipping: q.shipping, taxRate: q.tax_rate,
  });
  const revisions = db.prepare("SELECT id,revision,note,created_at,snapshot FROM quote_revisions WHERE quote_id=? ORDER BY id DESC").all(q.id)
    .map((r) => ({ ...r, snapshot: JSON.parse(r.snapshot) }));
  const expired = q.status === "quoted" && !!q.valid_until && q.valid_until < new Date().toISOString().slice(0, 10);
  return { ...q, items, priced, totals, revisions, expired };
}
