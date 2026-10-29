# iCare Technology: solar storefront and quotation platform

Next.js (App Router), JavaScript, Tailwind CSS v4, SQLite.

## Setup
```bash
npm install
cp .env.example .env.local   # set SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run dev                  # http://localhost:3000
```
On first start the database (`data/icare.db`) is created and seeded with **demo** categories, brands and products plus one admin user from `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Defaults (`admin@icare.local` / `ChangeMe123!`) are for local use only. Change them, and replace demo products from **Admin > Products & stock**.

## Scripts
`npm run build`, `npm start`, `npm run lint`, `npm test`, `npm run test:e2e` (server on :3100 + Edge/Chrome).

## Deploy
Needs a Node 22+ host with a **persistent disk** (SQLite file) and a single instance. Set `SESSION_SECRET` (long random), `NEXT_PUBLIC_SITE_URL`, company details and optionally `ANTHROPIC_API_KEY`, `TAX_RATE`. Run `npm run build && npm start`. For serverless or multi-instance hosting, move the data layer to a hosted database first.

## Before launch
Replace placeholder company details; add real products, images and datasheets; have policy pages reviewed legally; configure email delivery and (if wanted) a payment gateway; see "Known gaps" in `CLAUDE.md`.

## Vercel / serverless (demo only)
On Vercel the project folder is read-only, so the SQLite file is created in the OS temp dir (`/tmp/icare-data`). That storage is **ephemeral**: demo data re-seeds on cold starts and is not shared between instances, so orders, quotes and registrations can disappear. It is fine for showing the design; for real use run on a host with a persistent disk (set `DATA_DIR`) or move to a hosted database.

In the Vercel dashboard set Project Settings > Environment Variables (they are **not** read from `.env.example`): `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `NEXT_PUBLIC_SITE_URL`. Never put real secrets in `.env.example`.

## MongoDB data
Set `MONGODB_URI` (and `MONGODB_DB`) in `.env.local`, then load the demo data (catalogue, projects, guides, FAQ, settings):
```bash
node --env-file=.env.local scripts/import-data.mjs --reset
```
Users, orders and quotes are still stored in SQLite for now. On Vercel add the same two variables in Project Settings and allow Atlas network access from anywhere (0.0.0.0/0).
