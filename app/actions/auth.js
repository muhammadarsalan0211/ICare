"use server";
import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db, audit } from "@/lib/db.js";
import { hashPassword } from "@/lib/seed.js";
import { verifyPassword, createSession, destroySession, rateLimit } from "@/lib/auth.js";
import { clean, isEmail, isPhone } from "@/lib/validate.js";

const DUMMY = hashPassword("not-a-real-password"); // equalises timing for unknown emails

async function ip() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "local").split(",")[0].trim();
}
const safeNext = (n) => (typeof n === "string" && /^\/(?!\/)[\w\-/?=&.%]*$/.test(n) ? n : "/account");
const pwOk = (p) => typeof p === "string" && p.length >= 8 && p.length <= 128;

export async function login(_prev, fd) {
  const email = clean(fd.get("email"), 254).toLowerCase();
  const pw = String(fd.get("password") || "");
  if (!rateLimit(`login:${await ip()}:${email}`, 6, 5 * 60_000)) return { error: "Too many attempts. Try again in a few minutes." };
  const u = db.prepare("SELECT * FROM users WHERE email=?").get(email);
  const ok = verifyPassword(pw, u?.password_hash || DUMMY) && !!u;
  if (!ok) return { error: "Incorrect email or password." };
  await createSession(u.id);
  audit(u.id, "auth.login");
  redirect(safeNext(fd.get("next")));
}

export async function register(_prev, fd) {
  const name = clean(fd.get("name"), 100), email = clean(fd.get("email"), 254).toLowerCase();
  const phone = clean(fd.get("phone"), 20), company = clean(fd.get("company"), 120), pw = String(fd.get("password") || "");
  if (name.length < 2) return { error: "Please enter your name." };
  if (!isEmail(email)) return { error: "Please enter a valid email address." };
  if (phone && !isPhone(phone)) return { error: "Please enter a valid phone number." };
  if (!pwOk(pw)) return { error: "Password must be 8–128 characters." };
  if (!rateLimit(`register:${await ip()}`, 5, 10 * 60_000)) return { error: "Too many attempts. Try again later." };
  if (db.prepare("SELECT 1 FROM users WHERE email=?").get(email)) return { error: "An account with this email already exists. Try signing in." };
  const r = db.prepare("INSERT INTO users (email,name,phone,company,password_hash,role) VALUES (?,?,?,?,?,'customer')").run(email, name, phone || null, company || null, hashPassword(pw));
  await createSession(Number(r.lastInsertRowid));
  audit(Number(r.lastInsertRowid), "auth.register");
  redirect("/account");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

// No email provider is wired in, so the link is only logged on the server (dev) and never shown to the requester.
export async function requestReset(_prev, fd) {
  const email = clean(fd.get("email"), 254).toLowerCase();
  if (!rateLimit(`reset:${await ip()}`, 4, 15 * 60_000)) return { error: "Too many requests. Try again later." };
  const u = isEmail(email) && db.prepare("SELECT id FROM users WHERE email=?").get(email);
  if (u) {
    const token = crypto.randomBytes(32).toString("hex");
    const hash = crypto.createHash("sha256").update(token).digest("hex");
    db.prepare("DELETE FROM reset_tokens WHERE user_id=?").run(u.id);
    db.prepare("INSERT INTO reset_tokens (token_hash,user_id,expires) VALUES (?,?,?)").run(hash, u.id, Date.now() + 3600_000);
    audit(u.id, "auth.reset_requested");
    if (process.env.NODE_ENV !== "production") console.log(`[dev] password reset link: /reset/${token}`);
    // TODO(deploy): send via your email provider; see README "Email".
  }
  return { ok: "If that email has an account, reset instructions will be sent. Email delivery must be configured by the site owner; contact support if you do not receive anything." };
}

export async function resetPassword(_prev, fd) {
  const token = String(fd.get("token") || ""), pw = String(fd.get("password") || "");
  if (!pwOk(pw)) return { error: "Password must be 8–128 characters." };
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  const row = db.prepare("SELECT * FROM reset_tokens WHERE token_hash=?").get(hash);
  if (!row || row.expires < Date.now()) return { error: "This reset link is invalid or has expired." };
  db.transaction(() => {
    db.prepare("UPDATE users SET password_hash=? WHERE id=?").run(hashPassword(pw), row.user_id);
    db.prepare("DELETE FROM reset_tokens WHERE user_id=?").run(row.user_id);
  })();
  audit(row.user_id, "auth.reset_done");
  redirect("/login?reset=1");
}
