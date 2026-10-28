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
  return Response.json(info, { status: info.ok ? 200 : 500 });
}
