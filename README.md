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
