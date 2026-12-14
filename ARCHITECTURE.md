# Architecture & Tech Stack

## 1. Final Locked Stack
- **Application (Frontend + Backend + AI/WhatsApp):** Next.js (App Router, JavaScript) — Modular Monolith
- **Database & AI Vector Search (RAG):** **Neon** (PostgreSQL + `pgvector`)
- **ORM / Query Layer:** **Drizzle ORM** (`postgres` driver + `drizzle-kit`)
- **Images & Media:** **Cloudinary** (Free tier + CDN optimization)
- **Hosting (Phase 1):** Vercel Free Tier → **Phase 2 (Scale):** Docker on GCP Cloud Run or AWS (ECS / Lightsail / RDS)

---

## 2. Why This Stack?
- **Modular Monolith in Next.js:** Avoids managing separate Express/Python servers, CORS, and free-tier cold starts. Node.js natively handles LLM APIs, `pgvector` RAG, and WhatsApp webhooks. Business logic lives in `lib/services/` so heavy modules (like AI/WhatsApp) can be extracted into separate services later if needed.
- **Neon (PostgreSQL + `pgvector`):** Single source of truth for relational e-commerce data (orders, quotes, users), time-series daily live prices (`price_history`), flexible `JSONB` product specs, and AI RAG (`pgvector`). Chosen over Supabase Free because Neon gives **1 GB storage**, **DB branching** (`dev`/`prod`), **6-hour PITR**, and **auto-wakes** without hard-pausing after 7 days of inactivity (and we don't need Supabase Auth/Storage).
- **Drizzle ORM:** Lightweight (no heavy binary for serverless), JavaScript-friendly, native `pgvector` support, and SQL-like syntax for price-trend and `JSONB` queries.
- **Cloudinary:** Generous free tier with automatic WebP/AVIF compression, resizing, and global CDN.

---

## 3. Rules to Avoid Vendor Lock-In (AWS / GCP Ready)
1. **Standard PostgreSQL Only:** Connect via standard `DATABASE_URL` + Drizzle/`postgres` driver (no proprietary DB SDKs). Moving to AWS RDS or GCP Cloud SQL only requires changing `DATABASE_URL`.
2. **Standard Next.js (Docker-Ready):** Do not use Vercel-only packages (e.g., `@vercel/kv`, `@vercel/blob`). Keep `output: "standalone"` compatible so a `Dockerfile` deploys cleanly to GCP Cloud Run or AWS.
3. **Wrap External Services:** Keep media uploads behind `lib/storage.js` (Cloudinary today → AWS S3 / GCS later) and core logic in `lib/services/` (`pricing.js`, `catalog.js`, `orders.js`, `ai-brain.js`).
4. **Portable Cron Endpoints:** Trigger scheduled jobs (e.g. daily price snapshots) via standard HTTP routes (`/api/cron/*` protected by `CRON_SECRET`) so Vercel Cron, `cron-job.org`, AWS EventBridge, or GCP Cloud Scheduler all work identically.
5. **No Binary Files in DB:** Store images in Cloudinary and generate PDFs (e.g. quotations) on-the-fly so the 1 GB free Postgres tier lasts for years.
