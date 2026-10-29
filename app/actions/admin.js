"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, audit } from "@/lib/db.js";
import { getDb } from "@/lib/mongo.js";
import { getCategories, getBrands, invalidateCatalogCache, releaseStock } from "@/lib/catalog.js";
import { requirePerm } from "@/lib/auth.js";
import { clean, isSku } from "@/lib/validate.js";

const int = (v) => Math.max(0, Math.round(Number(v) || 0));
const slugify = (s) => clean(s, 80).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const lines = (text, max = 12) => String(text || "").split("\n").map((l) => clean(l, 600)).filter(Boolean).slice(0, max);

// "Key: Value" per line -> JSON object
function parseSpecs(text) {
  const out = {};
  for (const line of String(text || "").split("\n").slice(0, 40)) {
    const i = line.indexOf(":");
    if (i > 0) { const k = clean(line.slice(0, i), 60), v = clean(line.slice(i + 1), 200); if (k && v) out[k] = v; }
  }
  return out;
}
const isImageRef = (v) => /^https?:\/\/\S+$/i.test(v) || /^[A-Za-z0-9._\/-]+$/.test(v);

// Products live in MongoDB. `id` is the product's SKU (its _id); null when creating.
export async function saveProduct(id, _prev, fd) {
  const u = await requirePerm("products");
  const sku = id || clean(fd.get("sku"), 40).toUpperCase(), name = clean(fd.get("name"), 160);
  if (!sku || !name) return { error: "SKU and name are required." };
  if (!isSku(sku)) return { error: "SKU may only contain letters, numbers, dots, dashes and underscores." };
  const quoteOnly = !!fd.get("quote_only");
  const priceRaw = String(fd.get("price") ?? "").trim();
  const price = priceRaw === "" ? null : int(priceRaw);
  if (!quoteOnly && price == null) return { error: "Set a price, or mark the product as quote-only." };

  invalidateCatalogCache();
  const category = clean(fd.get("category"), 60), brand = clean(fd.get("brand"), 60) || null;
  if (!(await getCategories()).some((c) => c.slug === category)) return { error: "Choose a category." };
  if (brand && !(await getBrands()).some((b) => b.slug === brand)) return { error: "Unknown brand." };
  const images = lines(fd.get("images"));
  if (images.some((i) => !isImageRef(i))) return { error: "Images must be https links or file paths, one per line." };

  const specs = parseSpecs(fd.get("specs")), description = clean(fd.get("description"), 2000);
  const doc = {
    name, description, category, brand, price, quote_only: quoteOnly, stock: int(fd.get("stock")), warranty: clean(fd.get("warranty"), 120),
    specs, images, featured: !!fd.get("featured"), active: !!fd.get("active"), updated_at: new Date(),
    search: [sku, name, description, ...Object.values(specs)].join(" ").toLowerCase(),
  };
  const col = (await getDb()).collection("products");
  if (id) {
    await col.updateOne({ _id: id }, { $set: doc });
    audit(u.id, "product.updated", sku);
  } else {
    if (await col.findOne({ _id: sku }, { projection: { _id: 1 } })) return { error: "That SKU already exists." };
    await col.insertOne({ _id: sku, sku, slug: sku.toLowerCase(), created_at: new Date(), ...doc });
    audit(u.id, "product.created", sku);
  }
  revalidatePath("/shop"); revalidatePath("/admin/products"); revalidatePath(`/product/${sku.toLowerCase()}`);
  redirect("/admin/products");
}

export async function adjustStock(id, fd) {
  const u = await requirePerm("products");
  const stock = int(fd.get("stock"));
  await (await getDb()).collection("products").updateOne({ _id: id }, { $set: { stock } });
  audit(u.id, "stock.set", `${id} -> ${stock}`);
  revalidatePath("/admin/products");
}

const ORDER_STATUS = ["placed", "confirmed", "packed", "shipped", "delivered", "cancelled"];
const PAY_STATUS = ["pending", "paid", "failed", "refunded"];
export async function updateOrder(id, fd) {
  const u = await requirePerm("orders");
  const status = clean(fd.get("status"), 20), pay = clean(fd.get("payment_status"), 20);
  if (!ORDER_STATUS.includes(status) || !PAY_STATUS.includes(pay)) return;
  const prev = db.prepare("SELECT status FROM orders WHERE id=?").get(id);
  db.prepare("UPDATE orders SET status=?, payment_status=?, tracking=? WHERE id=?").run(status, pay, clean(fd.get("tracking"), 120) || null, id);
  // Cancelling returns stock (held in MongoDB) exactly once.
  if (status === "cancelled" && prev?.status !== "cancelled") {
    await releaseStock(db.prepare("SELECT sku, qty FROM order_items WHERE order_id=?").all(id).map((i) => ({ id: i.sku, qty: i.qty })));
  }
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
  const mdb = await getDb();
  if (kind === "category") await mdb.collection("categories").updateOne({ _id: slug }, { $setOnInsert: { slug, name, blurb: "", image: "", sort: 99 } }, { upsert: true });
  else if (kind === "brand") await mdb.collection("brands").updateOne({ _id: slug }, { $setOnInsert: { slug, name, logo: "", description: "" } }, { upsert: true });
  else return;
  invalidateCatalogCache();
  audit(u.id, `${kind}.created`, name);
  revalidatePath("/admin/catalog");
}
