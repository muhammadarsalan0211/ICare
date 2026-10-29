// Loads data-templates/*.json into MongoDB and copies local images to public/images.
//   node --env-file=.env.local scripts/import-data.mjs            upsert everything (safe to re-run)
//   node --env-file=.env.local scripts/import-data.mjs --reset    empty the managed collections first
import fs from "node:fs";
import path from "node:path";
import { MongoClient } from "mongodb";

const ROOT = "data-templates";
const rd = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const reset = process.argv.includes("--reset");
if (!process.env.MONGODB_URI) { console.error("MONGODB_URI missing. Run with: node --env-file=.env.local scripts/import-data.mjs"); process.exit(1); }

const now = new Date();
const text = (...parts) => parts.flat(Infinity).filter((x) => x != null && typeof x !== "object").join(" ").toLowerCase();

const categories = rd("categories.json").categories.map((c) => ({ _id: c.slug, ...c }));
const brands = rd("brands.json").brands.map((b) => ({ _id: b.slug, ...b }));
const products = rd("products.json").products.map((p) => ({
  _id: p.sku, slug: p.sku.toLowerCase(), ...p, quote_only: !!p.quote_only, price: p.price ?? null,
  images: p.images || [], created_at: now,
  search: text(p.sku, p.name, p.description, Object.values(p.specs || {}), p.tags, p.highlights),
}));
const projects = rd("projects.json").projects.map((p, i) => ({ _id: p.slug, sort: i, ...p }));
const resources = rd("resources.json").resources.map((r) => ({ _id: r.slug, ...r }));
const faqs = rd("faq.json").faqs.map((f, i) => ({ _id: `faq-${String(i + 1).padStart(2, "0")}`, sort: i, ...f }));
const testimonials = rd("testimonials.json").testimonials.map((t, i) => ({ _id: `t-${i + 1}`, sort: i, ...t }));
const team = rd("team.json").team.map((t, i) => ({ _id: `team-${i + 1}`, sort: i, ...t }));
const solutions = rd("solutions.json").solutions.map((s, i) => ({ _id: s.slug, sort: i, ...s }));
const policies = Object.entries(rd("policies.json").policies).map(([k, v]) => ({ _id: k, ...v }));
const { _note, ...settings } = rd("settings.json");

const sets = { categories, brands, products, projects, resources, faqs, testimonials, team, solutions, policies, settings: [{ _id: "main", ...settings }] };
const strip = (docs) => docs.map(({ _note: _n, ...d }) => d);

const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 20000 });
try {
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "icare");
  for (const [name, docs] of Object.entries(sets)) {
    const col = db.collection(name);
    if (reset) await col.deleteMany({});
    const clean = strip(docs);
    if (clean.length) await col.bulkWrite(clean.map((d) => ({ replaceOne: { filter: { _id: d._id }, replacement: d, upsert: true } })));
    console.log(`${name.padEnd(13)} ${String(clean.length).padStart(3)} documents`);
  }
  await db.collection("products").createIndexes([{ key: { slug: 1 }, unique: true }, { key: { category: 1, active: 1 } }, { key: { featured: 1 } }]);
  await db.collection("projects").createIndexes([{ key: { slug: 1 }, unique: true }, { key: { type: 1 } }]);
  await db.collection("resources").createIndex({ slug: 1 }, { unique: true });
  console.log("Indexes ready.");
} finally { await client.close(); }

// Local images (logos, avatars) are served by Next from /images/...
const src = path.join(ROOT, "images"), dst = path.join("public", "images");
fs.mkdirSync(dst, { recursive: true });
fs.cpSync(src, dst, { recursive: true, filter: (p) => !p.endsWith(".txt") && !p.endsWith(".md") });
console.log(`Local images copied to ${dst}`);
