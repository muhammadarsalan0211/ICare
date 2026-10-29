import os from "node:os";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Diagnostics for deployments: open /api/health to see whether the database can be opened and, if not, why.
// Exposes no secrets (only whether env vars are set, never their values).
export async function GET() {
  const info = {
    ok: false,
    node: process.version,
    platform: `${process.platform}-${process.arch}`,
    vercel: !!process.env.VERCEL,
    tmpdir: os.tmpdir(),
    env: { SESSION_SECRET: !!process.env.SESSION_SECRET, ADMIN_EMAIL: !!process.env.ADMIN_EMAIL, ADMIN_PASSWORD: !!process.env.ADMIN_PASSWORD },
  };
  try {
    const { db, resolveDataDir, driver } = await import("@/lib/db.js");
    info.driver = driver;
    info.dataDir = resolveDataDir();
    info.products = db.prepare("SELECT COUNT(*) c FROM products").get().c;
    info.ok = true;
  } catch (e) {
    info.error = { name: e?.name, code: e?.code, message: String(e?.message || e).slice(0, 400) };
  }
  // MongoDB (catalogue and content). Never echo the connection string.
  info.mongo = { configured: !!process.env.MONGODB_URI };
  if (info.mongo.configured) {
    try {
      const { getDb } = await import("@/lib/mongo.js");
      const m = await getDb();
      info.mongo.ok = true; info.mongo.products = await m.collection("products").countDocuments(); info.mongo.projects = await m.collection("projects").countDocuments();
    } catch (e) {
      info.mongo.ok = false; info.mongo.error = String(e?.message || e).replace(/\/\/[^@\s]+@/g, "//***@").slice(0, 200);
      info.ok = false;
    }
  } else info.ok = false;
  return Response.json(info, { status: info.ok ? 200 : 500 });
}
