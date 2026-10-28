import Database from "better-sqlite3";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { seed } from "./seed.js";

const globalForDb = globalThis;

// Where the SQLite file lives. Locally: ./data. On serverless hosts such as Vercel the project folder is
// read-only and only the OS temp dir is writable, so we use that there (DATA DIR IS EPHEMERAL: data resets
// on cold starts and is not shared between instances. Use a persistent disk or a hosted DB for real use).
// Override with DATA_DIR.
export function resolveDataDir() {
  const preferred = process.env.DATA_DIR || (process.env.VERCEL ? path.join(os.tmpdir(), "icare-data") : path.join(process.cwd(), "data"));
  for (const dir of [preferred, path.join(os.tmpdir(), "icare-data")]) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.accessSync(dir, fs.constants.W_OK);
      return dir;
    } catch {}
  }
  throw new Error("No writable directory available for the database");
}

function open() {
  const db = new Database(path.join(resolveDataDir(), "icare.db"));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
      phone TEXT, company TEXT, password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer', created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, blurb TEXT, sort INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS brands (
      id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY, sku TEXT UNIQUE NOT NULL, slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL, description TEXT, category_id INTEGER REFERENCES categories(id),
      brand_id INTEGER REFERENCES brands(id), price INTEGER, quote_only INTEGER DEFAULT 0,
      stock INTEGER DEFAULT 0, warranty TEXT, specs TEXT DEFAULT '{}',
      featured INTEGER DEFAULT 0, active INTEGER DEFAULT 1, created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_products_cat ON products(category_id, active);
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY, ref TEXT UNIQUE NOT NULL, user_id INTEGER REFERENCES users(id),
      idem_key TEXT UNIQUE, name TEXT, email TEXT, phone TEXT, address TEXT, city TEXT,
      payment_method TEXT, payment_status TEXT DEFAULT 'pending', status TEXT DEFAULT 'placed',
      subtotal INTEGER, shipping INTEGER, tax INTEGER, total INTEGER, currency TEXT DEFAULT 'PKR',
      tracking TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY, order_id INTEGER REFERENCES orders(id), product_id INTEGER,
      sku TEXT, name TEXT, unit_price INTEGER, qty INTEGER
    );
    CREATE TABLE IF NOT EXISTS quotes (
      id INTEGER PRIMARY KEY, ref TEXT UNIQUE NOT NULL, user_id INTEGER REFERENCES users(id),
      name TEXT, email TEXT, phone TEXT, company TEXT, customer_type TEXT, project TEXT,
      status TEXT DEFAULT 'requested', discount INTEGER DEFAULT 0, shipping INTEGER DEFAULT 0,
      tax_rate REAL DEFAULT 0, notes TEXT, valid_until TEXT, revision INTEGER DEFAULT 1,
      currency TEXT DEFAULT 'PKR', created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS quote_items (
      id INTEGER PRIMARY KEY, quote_id INTEGER REFERENCES quotes(id), product_id INTEGER,
      sku TEXT, name TEXT, qty INTEGER, unit_price INTEGER
    );
    CREATE TABLE IF NOT EXISTS audit (
      id INTEGER PRIMARY KEY, user_id INTEGER, action TEXT, detail TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS quote_revisions (
      id INTEGER PRIMARY KEY, quote_id INTEGER REFERENCES quotes(id), revision INTEGER,
      snapshot TEXT, note TEXT, created_by INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS reset_tokens (
      token_hash TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id), expires INTEGER
    );
  `);
  try { db.exec("ALTER TABLE quotes ADD COLUMN order_ref TEXT"); } catch {}
  try { db.exec("ALTER TABLE quotes ADD COLUMN customer_note TEXT"); } catch {}
  if (db.prepare("SELECT COUNT(*) c FROM categories").get().c === 0) seed(db);
  return db;
}

export const db = globalForDb.__icareDb ?? (globalForDb.__icareDb = open());

export function audit(userId, action, detail = "") {
  db.prepare("INSERT INTO audit (user_id, action, detail) VALUES (?,?,?)").run(userId ?? null, action, detail);
}
