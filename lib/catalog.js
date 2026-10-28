import { db } from "./db.js";

const BASE = `SELECT p.*, c.slug AS category_slug, c.name AS category_name, b.name AS brand_name, b.slug AS brand_slug
  FROM products p JOIN categories c ON c.id=p.category_id LEFT JOIN brands b ON b.id=p.brand_id`;

const parse = (p) => (p ? { ...p, specs: JSON.parse(p.specs || "{}") } : p);

export const getCategories = () => db.prepare("SELECT * FROM categories ORDER BY sort").all();
export const getBrands = () => db.prepare("SELECT * FROM brands ORDER BY name").all();
export const getCategory = (slug) => db.prepare("SELECT * FROM categories WHERE slug=?").get(slug);
export const getProduct = (slug) => parse(db.prepare(`${BASE} WHERE p.slug=? AND p.active=1`).get(slug));
export const getProductsByIds = (ids) =>
  ids.length ? db.prepare(`${BASE} WHERE p.id IN (${ids.map(() => "?").join(",")}) AND p.active=1`).all(...ids).map(parse) : [];
export const PACKAGES_SLUG = "solar-packages";
export const getFeatured = (n = 8) => db.prepare(`${BASE} WHERE p.featured=1 AND p.active=1 AND c.slug!=? LIMIT ?`).all(PACKAGES_SLUG, n).map(parse);

const SORTS = {
  newest: "p.id DESC",
  "price-asc": "COALESCE(p.price, 9e15) ASC",
  "price-desc": "COALESCE(p.price, -1) DESC",
  name: "p.name ASC",
};

export function searchProducts({ q, category, brand, min, max, inStock, sort = "newest", page = 1, pageSize = 12, withPackages = false } = {}) {
  const where = ["p.active=1"];
  const args = [];
  if (q) { where.push("(p.name LIKE ? OR p.sku LIKE ? OR p.description LIKE ? OR p.specs LIKE ?)"); const l = `%${q}%`; args.push(l, l, l, l); }
  if (category) { where.push("c.slug=?"); args.push(category); }
  else if (!withPackages) { where.push("c.slug!=?"); args.push(PACKAGES_SLUG); } // packages live in /packages, not the shop
  if (brand) { where.push("b.slug=?"); args.push(brand); }
  if (min) { where.push("p.price>=?"); args.push(Number(min)); }
  if (max) { where.push("p.price<=?"); args.push(Number(max)); }
  if (inStock) where.push("(p.stock>0 OR p.quote_only=1)");
  const order = SORTS[sort] || SORTS.newest;
  const w = where.join(" AND ");
  const total = db.prepare(`SELECT COUNT(*) c FROM products p JOIN categories c ON c.id=p.category_id LEFT JOIN brands b ON b.id=p.brand_id WHERE ${w}`).get(...args).c;
  const items = db.prepare(`${BASE} WHERE ${w} ORDER BY ${order} LIMIT ? OFFSET ?`).all(...args, pageSize, (Math.max(1, page) - 1) * pageSize).map(parse);
  return { items, total, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

export const getPackages = () => searchProducts({ category: PACKAGES_SLUG, pageSize: 50, sort: "price-asc" }).items;
export const getShopCategories = () => getCategories().filter((c) => c.slug !== PACKAGES_SLUG);
