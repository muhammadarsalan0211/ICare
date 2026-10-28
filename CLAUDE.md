# iCare Technology: solar e-commerce + quotation platform

@AGENTS.md

## Requirements (summary of the brief)
Premium, production-minded solar storefront and B2B quotation platform. **JavaScript only** (no TypeScript), Next.js App Router, React, Tailwind v4. rem-first fluid responsive design (320 to 2560px, no horizontal overflow). Secrets, DB, pricing, AI calls stay server-side. Never fabricate payments, reviews, certifications, projects or partnerships.

## Stack and architecture
- Next.js 16 (Turbopack). `cacheComponents` is **off** (it conflicts with `dynamic`/`runtime` route configs; pages read DB/cookies per request).
- SQLite via `better-sqlite3@11` (pinned: v13 prebuilt segfaulted on Node 22.12 here). DB file `data/icare.db`, auto-created and seeded on first open (`lib/db.js`, `lib/seed.js`). `data/` is gitignored.
- Money = integer PKR. `lib/pricing.js` `computeTotals` runs server-side; the client only stores `{id, qty}`.
- Auth: scrypt passwords, HMAC-signed httpOnly cookie `icare_session` (`lib/auth.js`). RBAC in `PERMS` (products/orders/quotes/users); every admin page and action calls `requirePerm`. Audit rows written via `audit()`.
- Guests can view an order/quote only with ref **plus** the email used (`lib/access.js`).
- Server actions: `app/actions/{shop,quotes,auth,admin}.js`. Validation helpers: `lib/validate.js`.
- Quotes: requested -> quoted -> accepted/rejected/revision_requested -> converted. Each issue snapshots a row in `quote_revisions`. PDF at `/quote/[ref]/pdf` (pdfkit).
- AI assistant: `app/api/assistant/route.js`, grounded in catalogue rows; disabled message when `ANTHROPIC_API_KEY` is unset.
- Design: fonts Sora (headings) + Manrope (body) via next/font; Lenis smooth scroll + scroll-progress bar (`components/SmoothScroll.jsx`); `motion` for reveals/counters/mega-menu (`components/Motion.jsx`, `HeaderClient.jsx`); CSS page-in transition in `app/template.js`; inner pages use `PageHeader`. Tokens/utilities in `app/globals.css` (`btn` is an `@utility`).

## Commands
- `npm run dev` / `npm run build` / `npm start`
- `npm run lint`, `npm test` (unit), `npm run test:e2e` (needs a running server on :3100 and Edge/Chrome; `BASE_URL`, `CHROME_PATH` override)
- Start prod server for e2e: `npx next start -p 3100`

## Conventions
- Server Components by default; `"use client"` only for interactivity.
- Use rem/Tailwind scale; container class `container-x`. No new dependencies without need.
- Check `node_modules/next/dist/docs/` before using Next APIs (params/searchParams/cookies are async).

## Status
Verified on this machine (see last run): build, lint, 7 unit tests, 20 e2e checks (guest checkout, order access control, quote request -> price -> issue -> PDF -> accept -> convert, admin gating, no horizontal overflow at 320/375/768/1024/1440/2560).

Implemented: home, shop (packages excluded; they live in `/packages`), packages page, product (filters/sort/pagination), product (JSON-LD), brands, compare, solutions, builder, cart, checkout (COD/bank transfer, idempotent, stock-safe), orders, quotes, auth (login/register/reset), account, admin (dashboard, products/stock, categories/brands, orders, quotes editor, users/roles, audit), FAQ/about/contact/projects/resources/policies, sitemap, robots, 404/error.

## Known gaps / remaining work (be honest)
- **No payment gateway**: only COD and manual bank transfer. Card/wallet needs gateway credentials and webhook verification.
- **No email**: password reset link is only logged to the server console in dev; order/quote emails are not sent. Wire a provider in `app/actions/auth.js` and order/quote actions.
- Admin quote editor can only price existing line items (no custom lines); no admin pages for CMS content, discount codes, multi-currency/regions or product images/datasheets (ProductArt placeholders are used).
- No images, reviews, testimonials or projects are shown because none are real. Company details in `lib/config.js`/env are placeholders. Policy pages are template wording needing legal review.
- Rate limiting is in-memory (per process); use a shared store when scaling out. SQLite suits a single instance; migrate to Postgres for horizontal scale.
- Reference sites were fetched, but WebFetch returned markup only (no CSS/fonts), so only layout patterns (mega menu, numbered steps, counters, category tiles, calculator) informed the design; visuals are original illustrations (no real product photography).
- Not tested: Lighthouse scores, screen-reader walkthroughs, real-device browsers other than Edge.

- Shipping is a flat PKR 2,500 per order (`RULES.flatShipping`); there is **no** free-delivery rule. Confirm the real rate before launch.

- **Zoom-invariant layout**: from 70rem (1120px) up, `html { font-size: 1.211vw }` (17.44px at 1440px) and Tailwind `xl` is 70rem, so everything (all rem-based) scales with the viewport and the page looks identical at any browser zoom or resolution. Tune the one number in `app/globals.css`. Verified by `npm run test:zoom` (125% to 50%, drift about 1% or less). Below 1120px the normal responsive layout applies. Keep sizes in rem; avoid px widths and `min-[..px]` breakpoints.

- **Motion layer (keep adding, never strip)**: first-visit intro curtain (`components/Intro.jsx`, skipped for repeat visits, reduced motion and automated browsers via a script in `app/layout.js`; hero reveals wait for it via `introDelay()`); hero scene with cursor parallax, scroll lift, panel glint, rising sparks and orbit rings (`components/HeroScene.jsx`); cursor glow, magnetic buttons, spotlight cards, word-mask section headings (`components/Motion.jsx`); scroll-linked timeline (`components/HowItWorks.jsx`); drag/arrow product carousel (`components/ProductCarousel.jsx`); sliding nav pill (`components/HeaderClient.jsx`); two-row opposing marquee. Verify with `npm run test:zoom`, `npm run test:e2e`, and `node tests/anim.mjs <dir>` for screenshots.
