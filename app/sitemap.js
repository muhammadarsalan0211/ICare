import { getDb } from "@/lib/mongo.js";
import { COMPANY } from "@/lib/config.js";
import { POLICY_SLUGS } from "@/lib/site.js";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const base = COMPANY.site.replace(/\/$/, "");
  const db = await getDb();
  const ids = async (name, filter = {}) => (await db.collection(name).find(filter, { projection: { slug: 1 } }).toArray()).map((d) => d.slug || d._id);
  const [products, projects, resources, categories, solutions] = await Promise.all([
    ids("products", { active: { $ne: false } }), ids("projects"), ids("resources"), ids("categories"), ids("solutions"),
  ]);
  const fixed = ["", "/shop", "/packages", "/brands", "/builder", "/compare", "/projects", "/resources", "/faq", "/about", "/contact", "/quote/new"];
  const paths = [
    ...fixed,
    ...solutions.map((s) => `/solutions/${s}`),
    ...POLICY_SLUGS.map((p) => `/policies/${p}`),
    ...categories.filter((c) => c !== "solar-packages").map((c) => `/shop?category=${c}`),
    ...products.map((p) => `/product/${String(p).toLowerCase()}`),
    ...projects.map((p) => `/projects/${p}`),
    ...resources.map((r) => `/resources/${r}`),
  ];
  return paths.map((p) => ({ url: `${base}${p}` }));
}
