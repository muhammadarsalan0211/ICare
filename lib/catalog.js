import { getDb } from "./mongo.js";

// Catalogue (categories, brands, products) lives in MongoDB. Product `_id` is its SKU, exposed to the UI as `id`.
export const PACKAGES_SLUG = "solar-packages";

// Categories and brands are tiny and read on every page: cache briefly per process.
let cache = { at: 0, cats: null, brands: null };
export const invalidateCatalogCache = () => { cache = { at: 0, cats: null, brands: null }; };
async function taxonomy() {
  if (cache.cats && Date.now() - cache.at < 15_000) return cache;
  const db = await getDb();
  const [cats, brands] = await Promise.all([db.collection("categories").find().sort({ sort: 1 }).toArray(), db.collection("brands").find().sort({ name: 1 }).toArray()]);
  cache = { at: Date.now(), cats: cats.map((c) => ({ ...c, id: c._id })), brands: brands.map((b) => ({ ...b, id: b._id })) };
  return cache;
}

export async function getCategories() { return (await taxonomy()).cats; }
export async function getBrands() { return (await taxonomy()).brands; }
export async function getCategory(slug) { return (await getCategories()).find((c) => c.slug === slug) || null; }
export async function getShopCategories() { return (await getCategories()).filter((c) => c.slug !== PACKAGES_SLUG); }

// Mongo document -> the shape the UI already uses.
async function shape(docs) {
  const { cats, brands } = await taxonomy();
  const cm = new Map(cats.map((c) => [c.slug, c])), bm = new Map(brands.map((b) => [b.slug, b]));
  const one = (d) => d && ({
    ...d, id: d._id, specs: d.specs || {}, images: d.images || [], quote_only: !!d.quote_only,
    category_slug: d.category, category_name: cm.get(d.category)?.name || d.category,
    brand_slug: d.brand, brand_name: bm.get(d.brand)?.name || "",
  });
  return Array.isArray(docs) ? docs.map(one) : one(docs);
}

export async function getProduct(slug) {
  const db = await getDb();
  return shape(await db.collection("products").findOne({ slug: String(slug).toLowerCase(), active: { $ne: false } }));
}
export async function getProductsByIds(skus) {
  if (!skus.length) return [];
  const db = await getDb();
  return shape(await db.collection("products").find({ _id: { $in: skus }, active: { $ne: false } }).toArray());
}
export async function getFeatured(n = 8) {
  const db = await getDb();
  return shape(await db.collection("products").find({ featured: true, active: { $ne: false }, category: { $ne: PACKAGES_SLUG } }).limit(n).toArray());
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SORTS = { newest: { created_at: -1, _id: 1 }, name: { name: 1 } };

export async function searchProducts({ q, category, brand, min, max, inStock, sort = "newest", page = 1, pageSize = 12, withPackages = false } = {}) {
  const db = await getDb();
  const col = db.collection("products");
  const and = [{ active: { $ne: false } }];
  if (q) for (const w of String(q).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6)) and.push({ search: { $regex: esc(w) } });
  if (category) and.push({ category }); else if (!withPackages) and.push({ category: { $ne: PACKAGES_SLUG } }); // packages live in /packages
  if (brand) and.push({ brand });
  if (Number(min)) and.push({ price: { $gte: Number(min) } });
  if (Number(max)) and.push({ price: { $lte: Number(max) } });
  if (inStock) and.push({ $or: [{ stock: { $gt: 0 } }, { quote_only: true }] });
  const filter = { $and: and };
  const skip = (Math.max(1, page) - 1) * pageSize;

  const total = await col.countDocuments(filter);
  let docs;
  if (sort === "price-asc" || sort === "price-desc") {
    const dir = sort === "price-asc" ? 1 : -1;
    // Products without a price (quote only) always go last.
    docs = await col.aggregate([{ $match: filter }, { $addFields: { _p: { $ifNull: ["$price", dir === 1 ? 9e15 : -1] } } }, { $sort: { _p: dir, _id: 1 } }, { $skip: skip }, { $limit: pageSize }]).toArray();
  } else {
    docs = await col.find(filter).sort(SORTS[sort] || SORTS.newest).skip(skip).limit(pageSize).toArray();
  }
  return { items: await shape(docs), total, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getPackages() { return (await searchProducts({ category: PACKAGES_SLUG, pageSize: 50, sort: "price-asc" })).items; }

// ---- stock (atomic per product; roll back if any line cannot be satisfied) ----
export async function reserveStock(lines) {
  const col = (await getDb()).collection("products");
  const done = [];
  for (const { id, qty } of lines) {
    const r = await col.updateOne({ _id: id, stock: { $gte: qty } }, { $inc: { stock: -qty } });
    if (r.modifiedCount !== 1) { await releaseStock(done); return { ok: false, failed: id }; }
    done.push({ id, qty });
  }
  return { ok: true };
}
export async function releaseStock(lines) {
  const col = (await getDb()).collection("products");
  for (const { id, qty } of lines) await col.updateOne({ _id: id }, { $inc: { stock: qty } });
}
// Used when converting an accepted quotation: never goes below zero, ignores quote-only products.
export async function consumeStock(lines) {
  const col = (await getDb()).collection("products");
  for (const { id, qty } of lines) await col.updateOne({ _id: id, quote_only: { $ne: true } }, [{ $set: { stock: { $max: [0, { $subtract: ["$stock", qty] }] } } }]);
}
