import { getDb } from "./mongo.js";
import { COMPANY, RULES } from "./config.js";
import { SOLUTIONS as STATIC_SOLUTIONS, FAQ as STATIC_FAQ, POLICIES as STATIC_POLICIES } from "./content.js";

// Website content (settings, projects, guides, FAQ, team, ...) lives in MongoDB.
// Settings, FAQ, solutions and policies fall back to the built-in defaults so a database hiccup never blanks the footer or contact page.
const col = async (name) => (await getDb()).collection(name);
const plain = ({ _id, ...d }) => ({ ...d, id: _id });

export async function getSettings() {
  try { return (await (await col("settings")).findOne({ _id: "main" })) || {}; } catch { return {}; }
}

// Same shape as the old COMPANY constant, filled from settings when present.
export async function getCompany() {
  const c = (await getSettings()).company || {};
  const address = [c.address, c.city, c.country].filter(Boolean).join(", ");
  return {
    ...COMPANY,
    name: c.name || COMPANY.name, tagline: c.tagline || COMPANY.tagline, email: c.email || COMPANY.email,
    phone: c.phone || COMPANY.phone, address: address || COMPANY.address, whatsapp: c.whatsapp || "", hours: c.business_hours || "",
  };
}
export async function getBankDetails() { return (await getSettings()).bank_transfer || null; }
export const flatShipping = async () => (await getSettings()).commerce?.shipping_flat ?? RULES.flatShipping;

// ---- projects ----
export async function getProjects({ type, featured, limit } = {}) {
  const f = {};
  if (type) f.type = type;
  if (featured) f.featured = true;
  let c = (await col("projects")).find(f).sort({ sort: 1 });
  if (limit) c = c.limit(limit);
  return (await c.toArray()).map(plain);
}
export async function getProject(slug) { const d = await (await col("projects")).findOne({ _id: slug }); return d ? plain(d) : null; }
export async function getProjectsBySlugs(slugs) { return slugs.length ? (await (await col("projects")).find({ _id: { $in: slugs } }).toArray()).map(plain) : []; }

// ---- guides / resources ----
export async function getResources() { return (await (await col("resources")).find().sort({ published_on: -1 }).toArray()).map(plain); }
export async function getResource(slug) { const d = await (await col("resources")).findOne({ _id: slug }); return d ? plain(d) : null; }

// ---- small content collections ----
export async function getFaqs() {
  try {
    const rows = (await (await col("faqs")).find().sort({ sort: 1 }).toArray()).map(plain);
    if (rows.length) return rows;
  } catch {}
  return STATIC_FAQ.map(([question, answer], i) => ({ id: `f${i}`, group: "General", question, answer }));
}
export async function getTestimonials() { return (await (await col("testimonials")).find().sort({ sort: 1 }).toArray()).map(plain); }
export async function getTeam() { return (await (await col("team")).find().sort({ sort: 1 }).toArray()).map(plain); }

export async function getSolutions() {
  try {
    const rows = (await (await col("solutions")).find().sort({ sort: 1 }).toArray()).map(plain);
    if (rows.length) return rows;
  } catch {}
  return Object.entries(STATIC_SOLUTIONS).map(([slug, s]) => ({ id: slug, slug, ...s }));
}
export async function getSolution(slug) { return (await getSolutions()).find((s) => s.slug === slug) || null; }

export async function getPolicy(slug) {
  try { const d = await (await col("policies")).findOne({ _id: slug }); if (d) return { title: d.title, body: d.body }; } catch {}
  return STATIC_POLICIES[slug] || null;
}
export const POLICY_SLUGS = Object.keys(STATIC_POLICIES);
