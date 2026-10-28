import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db.js";

const COOKIE = "icare_session";
const SECRET = process.env.SESSION_SECRET || "dev-only-secret-change-me";
const MAX_AGE = 60 * 60 * 24 * 7;

export const STAFF_ROLES = ["super_admin", "product_manager", "inventory_manager", "sales_manager", "order_manager", "support"];
// Permission map enforced on the server for every admin action.
const PERMS = {
  products: ["super_admin", "product_manager", "inventory_manager"],
  orders: ["super_admin", "order_manager", "support"],
  quotes: ["super_admin", "sales_manager"],
  users: ["super_admin"],
};

const sign = (v) => crypto.createHmac("sha256", SECRET).update(v).digest("hex");

export function verifyPassword(pw, stored) {
  const [salt, hash] = stored.split(":");
  const test = crypto.scryptSync(pw, salt, 64);
  const known = Buffer.from(hash, "hex");
  return known.length === test.length && crypto.timingSafeEqual(known, test);
}

export async function createSession(userId) {
  const exp = Date.now() + MAX_AGE * 1000;
  const payload = `${userId}.${exp}`;
  const jar = await cookies();
  jar.set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getUser() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [id, exp, sig] = raw.split(".");
  const expected = sign(`${id}.${exp}`);
  if (!sig || sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  if (Number(exp) < Date.now()) return null;
  return db.prepare("SELECT id,email,name,phone,company,role FROM users WHERE id=?").get(Number(id)) ?? null;
}

export async function requireUser() {
  const u = await getUser();
  if (!u) redirect("/login");
  return u;
}

export async function requirePerm(area) {
  const u = await requireUser();
  if (!PERMS[area]?.includes(u.role)) redirect("/account");
  return u;
}

export const can = (user, area) => !!user && !!PERMS[area]?.includes(user.role);
export const isStaff = (user) => !!user && STAFF_ROLES.includes(user.role);

// Simple in-memory limiter for auth endpoints (per process).
const hits = new Map();
export function rateLimit(key, max = 8, windowMs = 60_000) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(key, arr);
  return arr.length <= max;
}
