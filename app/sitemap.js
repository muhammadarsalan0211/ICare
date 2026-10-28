import { db } from "@/lib/db.js";
import { COMPANY } from "@/lib/config.js";
import { SOLUTIONS, POLICIES } from "@/lib/content.js";

export const dynamic = "force-dynamic";

export default function sitemap() {
  const base = COMPANY.site.replace(/\/$/, "");
  const fixed = ["", "/shop", "/packages", "/brands", "/builder", "/compare", "/resources", "/faq", "/about", "/contact", "/projects", "/quote/new"];
  const paths = [
    ...fixed,
    ...Object.keys(SOLUTIONS).map((s) => `/solutions/${s}`),
    ...Object.keys(POLICIES).map((p) => `/policies/${p}`),
    ...db.prepare("SELECT slug FROM categories").all().filter((c) => c.slug !== "solar-packages").map((c) => `/shop?category=${c.slug}`),
    ...db.prepare("SELECT slug FROM products WHERE active=1").all().map((p) => `/product/${p.slug}`),
  ];
  return paths.map((p) => ({ url: `${base}${p}` }));
}
