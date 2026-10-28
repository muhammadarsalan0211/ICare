"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, audit } from "@/lib/db.js";
import { requirePerm } from "@/lib/auth.js";
import { clean } from "@/lib/validate.js";

const int = (v) => Math.max(0, Math.round(Number(v) || 0));
const slugify = (s) => clean(s, 80).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// "Key: Value" per line -> JSON object
function parseSpecs(text) {
  const out = {};
  for (const line of String(text || "").split("\n").slice(0, 40)) {
    const i = line.indexOf(":");
    if (i > 0) { const k = clean(line.slice(0, i), 60), v = clean(line.slice(i + 1), 200); if (k && v) out[k] = v; }
  }
  return out;
}

export async function saveProduct(id, _prev, fd) {
  const u = await requirePerm("products");
  const sku = clean(fd.get("sku"), 40).toUpperCase(), name = clean(fd.get("name"), 160);
  if (!sku || !name) return { error: "SKU and name are required." };
  const quoteOnly = fd.get("quote_only") ? 1 : 0;
  const priceRaw = String(fd.get("price") ?? "").trim();
  const price = priceRaw === "" ? null : int(priceRaw);
  if (!quoteOnly && price == null) return { error: "Set a price, or mark the product as quote-only." };
  const cat = Number(fd.get("category_id")), brand = Number(fd.get("brand_id")) || null;
  if (!db.prepare("SELECT 1 FROM categories WHERE id=?").get(cat)) return { error: "Choose a category." };
  const vals = [sku, name, clean(fd.get("description"), 2000), cat, brand, price, quoteOnly, int(fd.get("stock")),
    clean(fd.get("warranty"), 120), JSON.stringify(parseSpecs(fd.get("specs"))), fd.get("featured") ? 1 : 0, fd.get("active") ? 1 : 0];
  try {
    if (id) {
      db.prepare("UPDATE products SET sku=?,name=?,description=?,category_id=?,brand_id=?,price=?,quote_only=?,stock=?,warranty=?,specs=?,featured=?,active=? WHERE id=?").run(...vals, id);
      audit(u.id, "product.updated", `${sku}`);
    } else {
      let slug = slugify(sku) || slugify(name), n = 1;
      while (db.prepare("SELECT 1 FROM products WHERE slug=?").get(slug)) slug = `${slugify(sku)}-${++n}`;
      db.prepare("INSERT INTO products (sku,name,description,category_id,brand_id,price,quote_only,stock,warranty,specs,featured,active,slug) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)").run(...vals, slug);
      audit(u.id, "product.created", sku);
    }
  } catch (e) {
    if (String(e.message).includes("UNIQUE")) return { error: "That SKU already exists." };
    throw e;
  }
  revalidatePath("/shop"); revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function adjustStock(id, fd) {
  const u = await requirePerm("products");
  const stock = int(fd.get("stock"));
  db.prepare("UPDATE products SET stock=? WHERE id=?").run(stock, id);
  audit(u.id, "stock.set", `product ${id} -> ${stock}`);
  revalidatePath("/admin/products");
}

const ORDER_STATUS = ["placed", "confirmed", "packed", "shipped", "delivered", "cancelled"];
const PAY_STATUS = ["pending", "paid", "failed", "refunded"];
export async function updateOrder(id, fd) {
  const u = await requirePerm("orders");
  const status = clean(fd.get("status"), 20), pay = clean(fd.get("payment_status"), 20);
  if (!ORDER_STATUS.includes(status) || !PAY_STATUS.includes(pay)) return;
  const prev = db.prepare("SELECT status FROM orders WHERE id=?").get(id);
  db.transaction(() => {
    db.prepare("UPDATE orders SET status=?, payment_status=?, tracking=? WHERE id=?").run(status, pay, clean(fd.get("tracking"), 120) || null, id);
    // Cancelling returns stock exactly once.
    if (status === "cancelled" && prev?.status !== "cancelled") {
      for (const i of db.prepare("SELECT product_id, qty FROM order_items WHERE order_id=?").all(id))
        db.prepare("UPDATE products SET stock=stock+? WHERE id=?").run(i.qty, i.product_id);
    }
  })();
  audit(u.id, "order.updated", `${id}: ${status}/${pay}`);
  revalidatePath("/admin/orders");
}

const ROLES = ["customer", "support", "order_manager", "sales_manager", "inventory_manager", "product_manager", "super_admin"];
export async function setRole(id, fd) {
  const u = await requirePerm("users");
  const role = clean(fd.get("role"), 30);
  if (!ROLES.includes(role) || id === u.id) return; // can't change own role
  db.prepare("UPDATE users SET role=? WHERE id=?").run(role, id);
  audit(u.id, "user.role", `${id} -> ${role}`);
  revalidatePath("/admin/customers");
}

export async function addTaxonomy(kind, fd) {
  const u = await requirePerm("products");
  const name = clean(fd.get("name"), 80), slug = slugify(name);
  if (!name || !slug) return;
  if (kind === "category") db.prepare("INSERT OR IGNORE INTO categories (slug,name,sort) VALUES (?,?,99)").run(slug, name);
  else if (kind === "brand") db.prepare("INSERT OR IGNORE INTO brands (slug,name) VALUES (?,?)").run(slug, name);
  else return;
  audit(u.id, `${kind}.created`, name);
  revalidatePath("/admin/catalog");
}
