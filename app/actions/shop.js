"use server";
import { db, audit } from "@/lib/db.js";
import { getUser, rateLimit } from "@/lib/auth.js";
import { getProductsByIds, reserveStock, releaseStock } from "@/lib/catalog.js";
import { computeTotals, makeRef } from "@/lib/pricing.js";
import { PAYMENT_METHODS, RULES } from "@/lib/config.js";
import { clean, isEmail, isPhone, cleanLines } from "@/lib/validate.js";

// Public display data only; never trusted for pricing at checkout. `ids` are product SKUs.
export async function lookupProducts(ids) {
  const list = cleanLines((ids || []).map((id) => ({ id, qty: 1 }))).map((l) => l.id);
  return (await getProductsByIds(list)).map((p) => ({
    id: p.id, slug: p.slug, name: p.name, sku: p.sku, price: p.price, quote_only: !!p.quote_only,
    stock: p.stock, category_slug: p.category_slug, brand_name: p.brand_name, image: p.images?.[0] || null,
  }));
}

export async function placeOrder({ items, customer, payment, idem }) {
  const email = clean(customer?.email, 254).toLowerCase();
  const f = {
    name: clean(customer?.name, 100), email, phone: clean(customer?.phone, 20),
    address: clean(customer?.address, 300), city: clean(customer?.city, 80),
  };
  if (f.name.length < 2) return { error: "Please enter your full name." };
  if (!isEmail(f.email)) return { error: "Please enter a valid email address." };
  if (!isPhone(f.phone)) return { error: "Please enter a valid phone number." };
  if (f.address.length < 6 || f.city.length < 2) return { error: "Please enter a delivery address and city." };
  if (!PAYMENT_METHODS.some((m) => m.id === payment)) return { error: "Choose a payment method." };
  const key = clean(idem, 64);
  if (key.length < 8) return { error: "Invalid request. Please refresh and try again." };
  if (!rateLimit(`order:${f.email}`, 6, 60_000)) return { error: "Too many attempts. Please wait a minute." };

  const user = await getUser();
  const existing = db.prepare("SELECT ref, email FROM orders WHERE idem_key=?").get(key);
  if (existing) return { ok: true, ref: existing.ref, email: existing.email };

  const lines = cleanLines(items);
  if (!lines.length) return { error: "Your cart is empty." };
  const products = new Map((await getProductsByIds(lines.map((l) => l.id))).map((p) => [p.id, p]));
  const priced = [];
  for (const l of lines) {
    const p = products.get(l.id);
    if (!p) return { error: "A product in your cart is no longer available." };
    if (p.quote_only || p.price == null) return { error: `${p.name} is sold by quotation. Please move it to a quote request.` };
    if (p.stock < l.qty) return { error: `Only ${p.stock} of "${p.name}" in stock.` };
    priced.push({ p, qty: l.qty, unit_price: p.price });
  }
  const totals = computeTotals(priced);
  const ref = makeRef("ORD");

  // Stock lives in MongoDB, orders in SQLite: reserve stock atomically first, undo it if the order cannot be saved.
  const reserved = await reserveStock(priced.map(({ p, qty }) => ({ id: p.id, qty })));
  if (!reserved.ok) return { error: `"${products.get(reserved.failed)?.name || "An item"}" just went out of stock. Please review your cart.` };
  try {
    db.transaction(() => {
      const o = db.prepare(`INSERT INTO orders (ref,user_id,idem_key,name,email,phone,address,city,payment_method,subtotal,shipping,tax,total)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`)
        .run(ref, user?.id ?? null, key, f.name, f.email, f.phone, f.address, f.city, payment, totals.subtotal, totals.shipping, totals.tax, totals.total);
      const ins = db.prepare("INSERT INTO order_items (order_id,product_id,sku,name,unit_price,qty) VALUES (?,?,?,?,?,?)");
      for (const { p, qty, unit_price } of priced) ins.run(o.lastInsertRowid, null, p.sku, p.name, unit_price, qty);
    })();
  } catch (e) {
    await releaseStock(priced.map(({ p, qty }) => ({ id: p.id, qty })));
    throw e;
  }
  audit(user?.id, "order.placed", ref);
  return { ok: true, ref, email: f.email };
}

export async function submitQuote({ items, details }) {
  const d = {
    name: clean(details?.name, 100), email: clean(details?.email, 254).toLowerCase(), phone: clean(details?.phone, 20),
    company: clean(details?.company, 120), type: ["residential", "commercial", "industrial"].includes(details?.type) ? details.type : "residential",
    project: clean(details?.project, 2000),
  };
  if (d.name.length < 2) return { error: "Please enter your name." };
  if (!isEmail(d.email)) return { error: "Please enter a valid email address." };
  if (!isPhone(d.phone)) return { error: "Please enter a valid phone number." };
  const lines = cleanLines(items);
  if (!lines.length && d.project.length < 15) return { error: "Add products to your quote or describe your project (at least a sentence)." };
  if (!rateLimit(`quote:${d.email}`, 5, 60_000)) return { error: "Too many requests. Please wait a minute." };

  const user = await getUser();
  const products = new Map((await getProductsByIds(lines.map((l) => l.id))).map((p) => [p.id, p]));
  const ref = makeRef("QUO");
  db.transaction(() => {
    const q = db.prepare(`INSERT INTO quotes (ref,user_id,name,email,phone,company,customer_type,project,tax_rate)
      VALUES (?,?,?,?,?,?,?,?,?)`).run(ref, user?.id ?? null, d.name, d.email, d.phone, d.company, d.type, d.project, RULES.taxRate);
    const ins = db.prepare("INSERT INTO quote_items (quote_id,product_id,sku,name,qty,unit_price) VALUES (?,?,?,?,?,?)");
    for (const l of lines) {
      const p = products.get(l.id);
      if (p) ins.run(q.lastInsertRowid, null, p.sku, p.name, l.qty, p.quote_only ? null : p.price);
    }
  })();
  audit(user?.id, "quote.requested", ref);
  return { ok: true, ref, email: d.email };
}
