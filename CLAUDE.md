# iCare Technology: solar e-commerce + quotation platform

@AGENTS.md

## Requirements (summary of the brief)
Premium, production-minded solar storefront and B2B quotation platform. **JavaScript only** (no TypeScript), Next.js App Router, React, Tailwind v4. rem-first fluid responsive design (320 to 2560px, no horizontal overflow). Secrets, DB, pricing, AI calls stay server-side. Never fabricate payments, reviews, certifications, projects or partnerships.

## Stack and architecture
- Next.js 16 (Turbopack). `cacheComponents` is **off** (it conflicts with `dynamic`/`runtime` route configs; pages read DB/cookies per request).
- **Data stores (hybrid, phase 1):** catalogue and website content live in **MongoDB** (`lib/mongo.js`; `lib/catalog.js` = categories/brands/products with SKU as `_id`/`id`; `lib/site.js` = settings, projects, guides, FAQ, team, testimonials, solutions, policies). Users, orders, quotes and the audit log are still **SQLite** (`lib/db.js`; `better-sqlite3@11` locally, built-in `node:sqlite` on Vercel; file in `./data` or the OS temp dir). Stock is decremented atomically in MongoDB, then the order is saved in SQLite (rolled back on failure). Phase 2 = move users/orders/quotes to MongoDB (also fixes data loss on Vercel).
- Money = integer PKR. `lib/pricing.js` `computeTotals` runs server-side; the client only stores `{id, qty}`.
- Auth: scrypt passwords, HMAC-signed httpOnly cookie `icare_session` (`lib/auth.js`). RBAC in `PERMS` (products/orders/quotes/users); every admin page and action calls `requirePerm`. Audit rows written via `audit()`.
- Guests can view an order/quote only with ref **plus** the email used (`lib/access.js`).
- Server actions: `app/actions/{shop,quotes,auth,admin}.js`. Validation helpers: `lib/validate.js`.
- Quotes: requested -> quoted -> accepted/rejected/revision_requested -> converted. Each issue snapshots a row in `quote_revisions`. PDF at `/quote/[ref]/pdf` (pdfkit).
- AI assistant: `app/api/assistant/route.js`, grounded in catalogue rows; disabled message when `ANTHROPIC_API_KEY` is unset.
- Design ("Golden Hour Engineering", see `DESIGN.md`): fonts Sora (headings) + Manrope (body) via next/font; palette = night `#060e20`, dusk, navy, amber accent, **cream** surface (`--surface`), `--accent-700` is the AA-safe "amber-ink" for small text on light. Home = full-bleed night hero (`HeroScene` + `HeroCalculator`, header transparent over it via `.hdr[data-over]`), `StatementBand`, scroll-pinned `PinnedStory`, bento, rail, `PackageLadder`, `AccordionPanels`, `ProjectsEditorial`, golden-hour CTA in `Footer`. Sizing maths shared by hero calculator and `/builder` lives in `lib/sizing.js`. Lenis smooth scroll + scroll-progress bar (`components/SmoothScroll.jsx`); `motion` for reveals/counters/mega-menu; CSS page-in transition in `app/template.js`; inner pages use `PageHeader` (dawn strip). Tokens/utilities in `app/globals.css` (`btn` is an `@utility`; big numerals use `.numeral .outline-text` with `--stroke`, a gradient fill, because text-stroke shows Sora glyph overlaps). Reduced motion is handled with the `motion-reduce:` CSS variant (not `useReducedMotion` for markup) so server and client HTML match.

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
- Local dev on Node 24: `better-sqlite3` crashes; run with `USE_NODE_SQLITE=1` (project pins Node 22). `next build` can fail once with "database is locked" (workers race on SQLite WAL setup in `lib/db.js`); re-running passes. Pre-existing, not fixed.
- Not tested: Lighthouse scores, screen-reader walkthroughs, real-device browsers other than Edge.

- Shipping is a flat PKR 2,500 per order (`RULES.flatShipping`); there is **no** free-delivery rule. Confirm the real rate before launch.

- **Zoom-invariant layout**: from 70rem (1120px) up, `html { font-size: calc(1.211vw * var(--ui-scale)) }` with `--ui-scale: 0.8` (13.95px at 1440px; the owner wants the "80% browser zoom" look at every resolution, 1 would be the original larger size) and Tailwind `xl` is 70rem, so everything (all rem-based) scales with the viewport and the page looks identical at any browser zoom or resolution. Tune the one number in `app/globals.css`. Verified by `npm run test:zoom` (125% to 50%, drift about 1% or less). Below 1120px the normal responsive layout applies. Keep sizes in rem; avoid px widths and `min-[..px]` breakpoints.

- **Motion layer (keep adding, never strip)**: first-visit intro curtain (`components/Intro.jsx`, skipped for repeat visits, reduced motion and automated browsers via a script in `app/layout.js`; hero reveals wait for it via `introDelay()`); hero scene with cursor parallax, scroll lift, panel glint, rising sparks and orbit rings (`components/HeroScene.jsx`); cursor glow, magnetic buttons, spotlight cards, word-mask section headings (`components/Motion.jsx`); scroll-linked timeline (`components/HowItWorks.jsx`); drag/arrow product carousel (`components/ProductCarousel.jsx`); sliding nav pill (`components/HeaderClient.jsx`); two-row opposing marquee. Verify with `npm run test:zoom`, `npm run test:e2e`, and `node tests/anim.mjs <dir>` for screenshots.

- **Demo data and images**: `data-templates/*.json` (all records `"demo": true`) is imported with `node --env-file=.env.local scripts/import-data.mjs [--reset]`, which also copies `data-templates/images/` to `public/images/`. A product/project image is either an `https://` link or a path under `/images/`; `components/Img.jsx` shows the category illustration when a link is dead. `node scripts/check-images.mjs --browser` loads every link in a real browser (curl can pass links that browsers get 403 on). Image links come from third-party sites: **test only, replace with licensed images before launch**.
- **Secrets**: `MONGODB_URI` lives only in `.env.local` / Vercel env vars. `.env.example` is git-ignored (local template only, not in the repo): keep it placeholder-only anyway.
- Not yet used from settings: `commerce.shipping_zones` (shipping is still the flat rate), team/testimonial content is demo.

- **Site background + loader (home page)**: `components/SiteBackdrop.jsx` is a fixed full-viewport scene (golden-hour sky, wind farm, solar park, inverters) behind the whole home page; sections are translucent (`bg-night/[.6-.8]`, `bg-cream/[.9]`) so it shows through while scrolling. The still picture is `public/images/backdrop/scene.webp`, painted by `node scripts/build-backdrop.mjs` (needs Chrome via `CHROME_PATH`; scene data in `lib/backdrop.mjs`, writes `lib/backdropLeds.json`); only turbine rotors and inverter LEDs are live (transform/opacity keyframes `rotor`, `led`). Other routes have no backdrop. The loader (`components/Intro.jsx`, logo parts in `lib/logoParts.js` generated from `public/logo.svg`) runs ~3.7 s on first visit; `--intro-delay` (globals.css) and `introDelay()` (Motion.jsx) are 3.5 s to match. The scene is an illustration; a real photo can replace `scene.webp` but then the rotor overlays no longer line up (set `TURBINES` accordingly or drop `Rotor`).
