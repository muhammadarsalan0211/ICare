# iCare redesign: design direction (DRAFT for approval)

Status: **implemented** (approved). Deviations from this draft: big numerals use an amber-to-transparent gradient fill instead of an outline (Sora's glyph overlaps show inside a text-stroke); the hero calculator shows array size, panels, roof area and monthly use only (no payback figure, to avoid unsupported claims); the planned `BigNumeral` component is a CSS utility (`.numeral`); `HowItWorks.jsx` is kept but no longer used on the home page.

## 0. Owner brief (filled in from the research; edit freely)

Favourites distilled from the reference research (the brief's `[OWNER]` line):

- **Hero background:** a cinematic, full-bleed, light-driven scene (Dribbble "Ecovolt / Goreno" style landing pages; Awwwards Volta Solar for the aerial, immersive feel). Not a split text/image hero.
- **Scroll animation:** pinned, scroll-driven storytelling (Awwwards solar/energy nominees: Volta Solar "How it works" and cursor interaction; Virya Energy for calm, large-type sections).
- **Typography:** very large editorial headlines, oversized numerals, generous whitespace (Behance solar landing concepts; Figma "Sola", "SUNMAX", "UIFlare" for section structure).
- **Interactive element:** a live savings / system-size calculator in the hero (Volta Solar, Dribbble "Greenlight Solar" savings-calculator shot).
- **Never:** left-text/right-image hero, repeated centred-heading + 3 cards, stock icon grids, generic blue-green gradient.

**Honest limit of this research:** I opened Awwwards, Dribbble and Behance pages in a real browser, but they only showed listing pages and thumbnails (Dribbble results were empty without a login; the live sites sit behind "Visit Site"). So the favourites above come from titles, descriptions and thumbnails, not from studying each live site's motion. Please look at 3 to 5 of them yourself and correct this section; it is the highest-leverage input.

## 1. Audit of the current site (screenshots at 1440 and 375)

What works: solid brand tokens (navy + amber), a real motion layer, consistent components, a bento category grid, working product/quote flows.

What looks weak, and why:

1. **Hero is the exact pattern we must avoid.** Text on the left, an SVG sun-and-panels illustration on the right, stats under the text. The illustration is flat clip-art (a sun with rays over 12 identical panels), which reads as "template", not "premium".
2. **Weak focal point.** The page is dark at the top, then a hard fade to white with the "Scroll" cue sitting on the fade. The two-row marquee directly under the hero adds noise before any content.
3. **Same section rhythm all the way down.** Eyebrow + heading + grid of cards, repeated about eight times. No scale contrast, no full-bleed moments, no dark/light rhythm after the hero.
4. **Imagery is generic.** Category and project tiles use third-party test photos of mixed quality (several product tiles are blank or show a different crop). The demo-data notice already says these must be replaced before launch.
5. **Typography has no drama.** Heading sizes top out around 4.4rem for the hero and 2.75rem for sections; body and headings are close in weight. Numerals (stats) are small.
6. **Cold, flat surface colour.** `--surface` is a cool grey (#f4f6fa); with navy cards it feels like SaaS, not warm energy.
7. **Accessibility:** the `eyebrow` colour `#c9840a` on white/cream is about 3:1 (fails AA 4.5:1 for small text). The hero "Scroll" cue is navy on a dark-to-white fade. Muted body text `#586179` on cream is 5.75:1 (passes, but the new token below is stronger).
8. **Inner pages:** `PageHeader` is a generic dark banner with a title; the shop filters are an unstyled-looking form column. Consistent, but flat next to a premium home page.
9. **Mobile:** layout holds, but it is a stacked desktop (long single column, small hero scene). The home page is about 13,000 px tall at 375 px.
10. **Dev note (not design):** `better-sqlite3` crashes under Node 24 on this machine (the project pins Node 22). I ran the audit server with `USE_NODE_SQLITE=1`, which only sets an env var and changes no file.

## 2. Concept: "Golden Hour Engineering"

One sentence: **the page is a day of sunlight, from pre-dawn to golden hour, and the engineering that turns that light into power.**

Scrolling the home page moves the light: a deep-night hero ignites into dawn, warms through a cream "daylight" middle, and ends in a golden-hour CTA. Light, not decoration, creates the hierarchy.

Tone: confident, engineered, trustworthy, warm. Pakistan-relevant (high irradiance, load-shedding resilience) without cliché.

## 3. Palette (exact values, contrast measured)

Brand navy `#11284C` and amber stay (they come from the logo). We add warmth and depth.

| Token | Hex | Role |
|---|---|---|
| `--night` | `#060E20` | hero, dark sections (existing `--brand-ink`) |
| `--dusk` | `#14213D` | cards on dark, gradients |
| `--navy` | `#11284C` | headings on light, primary buttons |
| `--amber` | `#F5A712` | single accent: CTAs, light, key numerals |
| `--amber-300` | `#FFD27A` | glow, gradients, highlights on dark |
| `--ember` | `#FF7A1A` | rare: gradient end for "sun" light only |
| `--cream` | `#FFF6E5` | new warm surface (replaces cool grey) |
| `--paper` | `#FFFFFF` | cards on cream |
| `--mist` | `#B8C2D9` | secondary text on dark |
| `--ink-muted` | `#4A5470` | secondary text on light |
| `--amber-ink` | `#8A5A00` | small amber text on light (eyebrows, links) |

Measured contrast (WCAG):

- amber on night 9.55:1; white on night 19.24:1; mist on night 10.77:1; dim `#8E9BB8` on night 6.90:1
- navy on cream 13.67:1; ink-muted on cream 7.00:1; **amber-ink on cream 5.52:1** (replaces the failing `#c9840a`, 2.88:1 on cream)
- night text on amber button 9.55:1; white on navy 14.67:1

Rules: amber is the only saturated colour; it appears as light (glow, sun, key number, CTA), never as large flat fills. No blue-to-green gradients.

## 4. Typography

Keep **Sora** (display) + **Manrope** (body): already loaded, distinctive enough, no new font cost.

- Hero headline: `clamp(3.5rem, 2rem + 7vw, 9rem)`, weight 800, tracking `-0.045em`, line-height 0.95. Overlaps the scene.
- Section headline: `clamp(2.25rem, 1.4rem + 3vw, 4.5rem)`, with ONE word in outline/amber for emphasis.
- Oversized numerals (stats, steps): `clamp(4rem, 2rem + 9vw, 11rem)`, outlined or amber-to-transparent.
- Body: 1.0625rem / 1.65, `ink-muted` on light, `mist` on dark. Eyebrows: 0.75rem, 0.2em tracking, `amber-ink` on light, `amber` on dark.
- All sizes in rem so the zoom-invariant system keeps working.

## 5. Layout language

- 12-column grid inside `container-x`; allow **full-bleed** sections that ignore it.
- Alternate section "weather": night -> dawn (cream) -> day (white) -> dusk (navy) -> golden hour (CTA). Never three light sections in a row.
- Asymmetric splits (7/5, 5/7), bento grids with one dominant tile, sticky pinned scenes, horizontal rails. No repeated three-equal-cards.
- Radius: large (1.5rem) on cards, full pill on buttons; hairline borders `rgb(255 255 255 / .1)` on dark.
- Spacing rhythm: sections 7 to 10rem apart on desktop, 4.5rem on mobile.

## 6. Home page structure (new)

1. **Hero, "First light" (full-bleed, night).** Giant headline across the full width over a layered scene (see section 7). Text is not in a left column: headline top-left at huge scale, the scene fills the viewport behind and under it, and the bottom edge holds a glass "instrument bar": live **savings / system-size calculator** (monthly bill slider -> kW, panels, indicative payback) with an amber "Get this quote" CTA, plus the three catalogue counters. Trust line is factual only (what the site actually does).
2. **Statement band (cream).** One huge sentence, words reveal with scroll ("Every watt specified, priced and documented."). Replaces the noisy two-row marquee; a single slim marquee may live in the footer zone.
3. **Pinned story, "From sun to socket" (night, sticky).** 4 scenes driven by scroll: sunlight -> panel -> inverter/battery -> your home. The four existing steps (Choose, Request or buy, Quotation, Order & delivery) become the captions, with large outlined numerals 01 to 04.
4. **Catalogue bento (dawn/cream).** One large dominant tile (panels), smaller tiles around; hover reveals spec chips. Uses the existing category data.
5. **Featured products rail (white).** Horizontal drag rail with oversized price/spec typography; keeps `ProductCarousel` behaviour.
6. **Packages (dusk, full-bleed).** Three packages as a comparison "ladder" (sizes kW) instead of three equal cards.
7. **Solutions (asymmetric).** Residential / Commercial / Industrial as three tall panels that expand on hover (accordion), images or generated light scenes.
8. **Projects (editorial).** Large alternating image + number layout, only real/demo-marked entries.
9. **Builder (cream).** The calculator continues here in full; the hero calculator deep-links with its values.
10. **Why buy here + testimonials.** Compact, with big numerals; testimonials stay clearly marked demo until real.
11. **Golden-hour CTA + footer.** Warm gradient CTA, quieter footer.

Inner pages: `PageHeader` becomes a slimmer "dawn strip" with a large outlined section numeral and a light sweep; shop/product/quote/cart restyled with the new tokens (cream surface, amber-ink eyebrows, larger type, calmer filters) and no logic changes.

## 7. Hero scene (technical approach, to avoid fake photography)

Original, code-drawn, no stock photos:

- Layered **SVG + CSS (+ optional canvas for particles)**: sky gradient that shifts from night to dawn with scroll, a low sun/horizon glow, perspective panel array receding to the horizon (CSS 3D transform), light rays, rising sparks.
- Cursor parallax (reuse `HeroScene` springs) and a scroll-driven light sweep across the panels.
- Respect `prefers-reduced-motion`: static dawn frame, no parallax or pinned scroll-jacking.
- Performance: no WebGL in v1; the scene is vector, under about 30 KB, lazy where below the fold; LCP is the headline text.
- Real photography slots: the hero supports an optional licensed photo/video background (`/images/hero.*`) that replaces the vector horizon without layout change. **Needs from you:** licensed installation photos or a short drone clip.

## 8. Motion principles

- Light is the protagonist: motion moves light (glow, sweep, sun position), not boxes.
- One easing curve (`--ease-out`), 0.6 to 1.1s reveals, staggers of 60 to 90 ms.
- Keep and extend the existing layer: intro curtain, cursor glow, magnetic buttons, spotlight cards, word-mask headings, Lenis, sliding nav pill. Nothing is removed.
- Scroll-jacking only inside the pinned story, never elsewhere; always skippable by plain scrolling.

## 9. Components to add or restyle

New: `StatementBand`, `PinnedStory`, `HeroCalculator` (client), `PackageLadder`, `AccordionPanels`, `BigNumeral`. Restyle: `Header`/`HeaderClient` (transparent over hero, solid after scroll), `Footer`, `PageHeader`, `ProductCard`, `PackageCard`, `ProjectCard`, buttons, inputs, filter panel.

The calculator uses the same assumptions as `/builder` (visible and editable) and labels results "indicative"; no new pricing logic and no figures presented as guarantees.

## 10. Constraints I will hold

- JavaScript only, Next.js App Router, Tailwind v4, rem-first, `container-x`, zoom-invariant scaling (`--ui-scale`), no px widths or `min-[..px]` breakpoints.
- No changes to auth, checkout, quotes, pricing, admin, DB, actions or API routes.
- No fabricated reviews, certifications, projects, partners or payments; demo data stays marked.
- No new dependency unless justified in the PR (none planned for v1).
- Check `npm run lint`, `build`, `test:zoom`, `test:e2e` and before/after screenshots at each stage.

## 11. Build order (after you approve)

1. Tokens in `app/globals.css` (palette, type scale, cream surface, `amber-ink`, fixes for eyebrow contrast).
2. Header, footer.
3. Hero + `HeroCalculator`.
4. Statement band, pinned story, bento, rail, ladder, solutions, projects, builder, CTA.
5. Inner pages (`PageHeader`, shop, product, quote, cart, account).
6. Mobile pass at 320/375/768, zoom pass, reduced-motion pass.

## 12. Needed from you

1. Approve or edit sections 2 to 7 (especially the concept and the hero).
2. 3 to 5 reference sites you actually like, with one line each (replaces section 0 if different).
3. Assets: licensed installation photos / short drone clip, product photos, final logo files. Until then the site uses vector scenes and demo images.
4. Confirm the real shipping rate and company details (still placeholders).
