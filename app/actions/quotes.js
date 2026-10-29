"use server";
import { revalidatePath } from "next/cache";
import { db, audit } from "@/lib/db.js";
import { getUser, requirePerm } from "@/lib/auth.js";
import { canView } from "@/lib/access.js";
import { getQuote } from "@/lib/quotes.js";
import { computeTotals, makeRef } from "@/lib/pricing.js";
import { RULES } from "@/lib/config.js";
import { clean } from "@/lib/validate.js";
import { consumeStock } from "@/lib/catalog.js";

const int = (v, max = 1e9) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));

// Customer: accept / decline / ask for revision. Only allowed on an issued, unexpired quotation.
export async function respondQuote(ref, email, decision, note) {
  const user = await getUser();
  const raw = db.prepare("SELECT * FROM quotes WHERE ref=?").get(ref);
  if (!canView(raw, user, email)) return { error: "Not found." };
  const q = getQuote(ref);
  if (q.status !== "quoted") return { error: "This quotation is not awaiting your response." };
  if (q.expired && decision === "accept") return { error: "This quotation has expired. Please ask us to revise it." };
  const next = { accept: "accepted", reject: "rejected", revise: "revision_requested" }[decision];
  if (!next) return { error: "Invalid action." };
  db.prepare("UPDATE quotes SET status=?, customer_note=? WHERE id=?").run(next, clean(note, 1000) || null, q.id);
  audit(user?.id, `quote.${next}`, ref);
  revalidatePath(`/quote/${ref}`);
  return { ok: true };
}

// Staff: save pricing; with send=true issue the quotation and snapshot a revision.
export async function saveQuote(ref, data, send) {
  const user = await requirePerm("quotes");
  const q = getQuote(ref);
  if (!q) return { error: "Not found." };
  if (["accepted", "converted", "rejected"].includes(q.status)) return { error: "This quotation is closed." };

  const prices = Array.isArray(data?.items) ? data.items : [];
  const upd = db.prepare("UPDATE quote_items SET unit_price=?, qty=? WHERE id=? AND quote_id=?");
  const validUntil = /^\d{4}-\d{2}-\d{2}$/.test(data?.valid_until || "") ? data.valid_until : null;
  const tx = db.transaction(() => {
    for (const it of prices) {
      const price = it.unit_price === "" || it.unit_price == null ? null : int(it.unit_price);
      upd.run(price, Math.max(1, int(it.qty, 10000)), Number(it.id), q.id);
    }
    db.prepare("UPDATE quotes SET discount=?, shipping=?, tax_rate=?, valid_until=?, notes=? WHERE id=?")
      .run(int(data.discount), int(data.shipping), Math.min(1, Math.max(0, Number(data.tax_rate) || 0)), validUntil, clean(data.notes, 2000) || null, q.id);
  });
  tx();

  if (send) {
    const fresh = getQuote(ref);
    if (!fresh.items.length) return { error: "Add at least one line item." };
    if (!fresh.priced || fresh.items.some((i) => !(i.unit_price > 0))) return { error: "Every item needs a price above zero before issuing." };
    const revision = q.status === "revision_requested" ? q.revision + 1 : q.revision;
    const validDate = fresh.valid_until || new Date(Date.now() + RULES.quoteValidDays * 864e5).toISOString().slice(0, 10);
    db.transaction(() => {
      db.prepare("UPDATE quotes SET status='quoted', revision=?, valid_until=? WHERE id=?").run(revision, validDate, q.id);
      db.prepare("INSERT INTO quote_revisions (quote_id,revision,snapshot,note,created_by) VALUES (?,?,?,?,?)").run(
        q.id, revision,
        JSON.stringify({ items: fresh.items.map(({ sku, name, qty, unit_price }) => ({ sku, name, qty, unit_price })), totals: fresh.totals, valid_until: validDate }),
        q.status === "revision_requested" ? clean(q.customer_note, 500) : "Initial quotation", user.id);
    })();
  }
  audit(user.id, send ? "quote.issued" : "quote.saved", ref);
  revalidatePath(`/quote/${ref}`);
  revalidatePath("/admin/quotes");
  return { ok: true };
}

// Staff: turn an accepted quotation into an order priced exactly as quoted.
export async function convertQuote(ref) {
  const user = await requirePerm("quotes");
  const q = getQuote(ref);
  if (!q || q.status !== "accepted") return { error: "Only accepted quotations can be converted." };
  const orderRef = makeRef("ORD");
  db.transaction(() => {
    const t = computeTotals(q.items.map((i) => ({ unit_price: i.unit_price, qty: i.qty })), { discount: q.discount, shipping: q.shipping, taxRate: q.tax_rate });
    const o = db.prepare(`INSERT INTO orders (ref,user_id,idem_key,name,email,phone,address,city,payment_method,subtotal,shipping,tax,total)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(orderRef, q.user_id, `quote:${q.ref}`, q.name, q.email, q.phone, q.project?.slice(0, 300) || "", "", "bank", t.subtotal, t.shipping, t.tax, t.total);
    const ins = db.prepare("INSERT INTO order_items (order_id,product_id,sku,name,unit_price,qty) VALUES (?,?,?,?,?,?)");
    for (const i of q.items) {
      ins.run(o.lastInsertRowid, null, i.sku, i.name, i.unit_price, i.qty);
    }
    db.prepare("UPDATE quotes SET status='converted', order_ref=? WHERE id=?").run(orderRef, q.id);
  })();
  // Stock is held in MongoDB: reduce it for the converted lines (never below zero, quote-only products ignored).
  await consumeStock(q.items.map((i) => ({ id: i.sku, qty: i.qty })));
  audit(user.id, "quote.converted", `${ref} -> ${orderRef}`);
  revalidatePath(`/quote/${ref}`);
  return { ok: true, orderRef };
}
