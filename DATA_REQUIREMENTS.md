# iCare: Demo data ki list

> **UPDATE:** Fake (demo) data `data-templates/*.json` mein **pehle se bhara hua** hai (27 products aur packages, 21 projects, 7 guides, FAQ, wagairah), aur taswiren aap ke diye hue **links** se jur chuki hain. Ab aap ko kuch download karne ki zaroorat nahi.
> Taswir ya to poora link (`https://...`) ho sakti hai ya `data-templates/images/` ke andar ki file (jaise `brands/demo-solar.svg`). Dono tarah chalta hai.
> Links ki jaanch: `node scripts/check-images.mjs --remote` (ab tak ke saare 12 links chalte hain).
> **Zaroori:** yeh links dusri websites ki taswiren hain, sirf test ke liye. Launch se pehle apni licensed taswiren lagayen. Link kabhi bhi band ho sakta hai; website us surat mein khud ek illustration dikha degi (jab hum image code lagayenge).
> Brand logos aur team ki photos maine local SVG banayi hain (fake naam, koi asli brand ya insaan nahi).
> Neeche ki baqi file batati hai ke har field ka matlab kya hai, agar aap data badalna chahein.

---

## 0. Poora plan (3 qadam)

1. **Aap:** data tayyar hai (aap ke links se taswiren bhi). Chahein to kuch badal dein.
2. **Aap:** MongoDB ki connection string (URI) dein (section 14 mein tareeqa likha hai).
3. **Main:** data MongoDB mein import karunga, aur website us data ko MongoDB se parh kar dikhayegi. Phir aap check karein ke asli data kaisa lagta hai.

> **Sab fake data ke saath `"demo": true` likhein.** Is se baad mein ek hi command se saara demo data hata kar asli data daal sakenge.
> Fake data mein bhi **asli company, asli log ya asli certifications ke naam mat likhein**, kyunke ek din ye website asli customers ko dikhegi.

---

## 1. Folder ki shakal

```
data-templates/            ← JSON files (aap yahan bharein)
  settings.json            company ki maloomat, bank, shipping, tax
  categories.json
  brands.json
  products.json            products + packages (dono isi mein)
  projects.json
  solutions.json           residential / commercial / industrial pages
  faq.json
  resources.json           guides / articles
  testimonials.json
  team.json
  policies.json
  users.json               sirf demo admin / customers (optional)
  images/                  ← saari taswiren yahan (neeche naming dekhein)
    logo/                  company ka logo
    brands/<brand-slug>.png
    categories/<category-slug>.jpg
    products/panels/panel-1.jpg ... (kuch hi taswiren, products unhein share karte hain)
    products/inverters, batteries, mounting, accessories, packages (isi tarah)
    projects/<slug>/cover.jpg, 1.jpg, 2.jpg ...
    resources/<slug>.jpg
    team/<name>.jpg
    datasheets/<sku>.pdf   (optional)
```

Taswiron ka rasta JSON mein is tarah hai: `"images": ["products/panels/panel-1.jpg", "products/panels/panel-2.jpg"]`.
Main images ko website ke `public/images/` mein copy kar dunga (ya aap ke batane par cloud storage par daal dunga, jaise Cloudinary).

---

## 2. Taswiron ke usool

| Cheez | Size (chaudai x lambai) | Format | Zyada se zyada size |
|---|---|---|---|
| Product (taswiren ek hi qism ke products mein share hoti hain) | 1200 x 900 (4:3) | JPG / WebP | 400 KB |
| Package | 1200 x 800 (3:2) | JPG / WebP | 400 KB |
| Category | 1200 x 800 | JPG / WebP | 300 KB |
| Brand logo | 400 x 200, transparent background | PNG / SVG | 100 KB |
| Project cover | 1600 x 900 (16:9) | JPG / WebP | 500 KB |
| Project gallery (4 se 8) | 1600 x 1067 (3:2) | JPG / WebP | 500 KB |
| Guide / resource cover | 1600 x 900 | JPG / WebP | 400 KB |
| Team member | 600 x 600 (chouras) | JPG / WebP | 150 KB |
| Company logo | SVG ya 1540 x 810 PNG | SVG / PNG | 100 KB |

- Product ki taswir saaf ya halke background par hon, takay card mein achhi lagen.
- File ke naam chhote haroof (lowercase) mein, bina space ke: `1.jpg`, `cover.jpg`.
- Agar aap taswiren internet se lein to sirf aisi jin ka istemal free ho (jaise Unsplash ya Pexels) aur har taswir ka link `credit` field mein likh dein.
- Har taswir ke saath chhota sa `alt` text bhi likhein (jaise "550W monocrystalline panel, front view"). Is se website accessible aur SEO behtar hota hai.

---

## 3. Products (`products.json`): sab se zaroori

Har product ek object hai. **Z** = zaroori, **O** = optional.

| Field | | Kya likhna hai | Example |
|---|---|---|---|
| `sku` | Z | Unique code, har product ka alag | `PNL-550M` |
| `name` | Z | Product ka naam | `550W Monocrystalline Solar Panel` |
| `category` | Z | `categories.json` ka `slug` | `solar-panels` |
| `brand` | Z | `brands.json` ka `slug` | `demo-solar` |
| `description` | Z | 1 se 3 jumle | `High-efficiency half-cut mono PERC module...` |
| `price` | Z | Poore rupay (bina comma, bina decimal). Agar qeemat quotation se ho to `null` | `24500` |
| `quote_only` | Z | `true` agar online khareedna nahi, sirf quotation | `false` |
| `stock` | Z | Kitne maujood hain (quote_only ke liye `0`) | `240` |
| `warranty` | Z | Warranty ka text | `12-year product, 25-year performance` |
| `specs` | Z | Naam: value ki list (neeche dekhein) | `{ "Rated power": "550 W" }` |
| `images` | Z | 1 se 3 taswiren, pehli mukhya hai. Ek hi qism ke products (jaise sab panels) common taswiren share kar sakte hain | `["products/panels/panel-1.jpg", ...]` |
| `image_alt` | O | Taswir ka alt text | `550W panel, front view` |
| `featured` | O | Home page par "Popular" mein dikhana ho to `true` | `true` |
| `highlights` | O | 3 se 5 chhote nukte | `["Half-cut cells", "Low-light performance"]` |
| `datasheet` | O | PDF ka rasta | `datasheets/PNL-550M.pdf` |
| `weight_kg`, `dimensions_mm` | O | Wazan aur size | `28.5`, `"2278 x 1134 x 35"` |
| `tags` | O | Search ke liye lafz | `["mono", "perc", "550w"]` |
| `seo_title`, `seo_description` | O | Google ke liye title / description | |
| `active` | O | Chhupana ho to `false` | `true` |
| `demo` | Z | Fake data par hamesha `true` | `true` |

### Specs ke naam (har category ke liye ek jaise rakhein, taake "Compare" page sahi chale)

- **solar-panels:** `Rated power`, `Cells`, `Efficiency`, `Dimensions`, `Weight`, `Type`
- **inverters:** `Rated output`, `Type` (On-grid / Hybrid / Off-grid), `Phase`, `MPPT inputs`, `Battery voltage`, `Efficiency`
- **batteries:** `Capacity`, `Chemistry`, `Voltage`, `Cycles`, `Depth of discharge`
- **mounting:** `Material`, `Suitable for`, `Wind rating`
- **accessories:** `Cross-section` / `Rating`, `Length`, `Material`

Kam az kam **3 products har category mein**, aur **kul 20 se 30 products** ho to website achhi tarah test hogi.
Kuch products ke liye `quote_only: true` bhi rakhein (jaise bari inverter), aur kuch ka stock `0` bhi, taake "Out of stock" bhi nazar aaye.

---

## 4. Packages (`products.json` mein hi, category `solar-packages`)

Package bhi product hi hai, lekin in extra fields ke saath:

| Field | | Kya likhna hai | Example |
|---|---|---|---|
| `specs["System size"]` | Z | Total kW | `5 kW` |
| `specs["Panels"]` | Z | Tadaad aur watt | `10 x 550W` |
| `specs["Inverter"]` | Z | Inverter ki qism | `5kW hybrid` |
| `specs["Storage"]` | O | Battery | `Optional` |
| `includes` | Z | Package mein kya kya shamil hai (list) | `["10 panels", "5kW inverter", "Mounting kit", "DC cables"]` |
| `suitable_for` | O | Kis ke liye | `3 to 4 bedroom home` |
| `price` | Z | Aam taur par `null` (quotation) | `null` |

4 se 6 packages (1 kW se 50 kW tak) rakhein.

---

## 5. Categories (`categories.json`)

| Field | | Kya likhna hai |
|---|---|---|
| `slug` | Z | Chhota unique naam (URL mein), jaise `solar-panels` |
| `name` | Z | Dikhne wala naam |
| `blurb` | Z | Ek line ki tafseel (menu mein dikhti hai) |
| `image` | Z | Category ki taswir |
| `sort` | O | Kis tarteeb mein dikhana hai (1, 2, 3...) |

Maujooda 6: solar-panels, inverters, batteries, solar-packages, mounting, accessories. Naye shamil karna chahein to likh dein.

---

## 6. Brands (`brands.json`)

`slug` (Z), `name` (Z), `logo` (Z), `country` (O), `website` (O, fake bhi chalega), `description` (O, 1 se 2 jumle), `demo` (Z).
3 se 6 brands. **Fake brand ke naam banayein**, asli brand (Jinko, Huawei wagairah) ka naam mat dein.

---

## 7. Projects (`projects.json`): abhi website par khali hai, yahan sab naya data chahiye

| Field | | Kya likhna hai | Example |
|---|---|---|---|
| `slug` | Z | URL ke liye chhota naam | `lahore-villa-10kw` |
| `title` | Z | Project ka title | `10 kW rooftop system for a villa in Lahore` |
| `type` | Z | `residential` / `commercial` / `industrial` | `residential` |
| `city` | Z | Shehar | `Lahore` |
| `capacity_kw` | Z | System ki kW | `10` |
| `completed_on` | Z | Mukammal hone ki tareekh (`YYYY-MM`) | `2026-03` |
| `client` | O | Client ka naam ya `Private client` | `Private client` |
| `summary` | Z | 1 se 2 jumle (card ke liye) | |
| `challenge` | O | Masla kya tha | |
| `solution` | O | Humne kya kiya | |
| `results` | O | Nateeja (faham ho, bina jhoote daawon ke) | |
| `highlights` | Z | 3 se 5 aankre: label aur value | `[{"label":"Panels","value":"18 x 550W"}]` |
| `products_used` | O | Product `sku` ki list | `["PNL-550M","INV-10H"]` |
| `cover` | Z | Mukhya taswir | `projects/lahore-villa-10kw/cover.jpg` |
| `gallery` | Z | 4 se 8 taswiren | |
| `testimonial` | O | `{ "quote", "name", "role" }` (fake ho to demo likhein) | |
| `video_url` | O | YouTube link | |
| `featured` | O | Home par dikhana ho to `true` | |
| `demo` | Z | `true` | |

6 se 8 projects rakhein: 3 residential, 3 commercial, 1 se 2 industrial.

---

## 8. Settings (`settings.json`): ek hi object

- **Company:** `name`, `tagline`, `email`, `phone`, `whatsapp`, `address`, `city`, `country`, `business_hours`, `map_url` (O)
- **Social:** `facebook`, `instagram`, `linkedin`, `youtube` (jo ho, baqi khali)
- **Logo / favicon:** `logo` aur `favicon` ke raste
- **Paisa:** `currency` (`PKR`), `tax_rate` (jaise `0.18`, ya `0`), `shipping_flat` (flat rate), `quote_valid_days` (`14`)
- **Bank transfer ki tafseel (fake rakhein):** `bank_name`, `account_title`, `account_number`, `iban`, `branch`
- **Home page ke alfaaz:** `hero_title`, `hero_subtitle`, `hero_primary_cta`, `hero_secondary_cta`, `announcement` (O)
- **Stats (agar dikhana ho, aur sirf agar sach hon ya demo likha ho):** jaise `{ "label": "Projects completed", "value": 120 }`

---

## 9. Solutions (`solutions.json`)

3 pages (residential, commercial, industrial). Har ek ke liye: `title`, `intro` (1 jumla), `points` (4 nukte), `image`, `categories` (kaun si categories ke products dikhane hain), `typical_size` (O, jaise "3 to 15 kW").

---

## 10. FAQ (`faq.json`)

8 se 12 sawal. Har ek: `group` (`Orders`, `Quotations`, `Payments`, `Installation`, `Warranty`), `question`, `answer`.

## 11. Resources / Guides (`resources.json`)

4 se 6 articles. Har ek: `slug`, `title`, `category` (jaise "Buying guide"), `read_minutes`, `excerpt` (2 jumle), `body` (Markdown, 300 se 600 lafz), `cover`, `published_on`, `author`.

## 12. About, Team aur Testimonials

- **Team (`team.json`):** 3 se 5 log: `name` (fake), `role`, `photo`, `bio` (1 se 2 jumle).
- **Testimonials (`testimonials.json`):** 3 se 5: `quote`, `name` (fake), `role`, `city`, `rating` (1 se 5), `project` (O, project ka slug), `demo: true`.
- **About ka mawad:** `settings.json` mein `about_story` (2 se 3 paragraph) aur `about_mission` (1 jumla).

> Testimonials aur team **sirf test ke liye** hain. Asli launch se pehle inhein hatana hoga.

## 13. Policies, Shipping aur Demo users

- **Policies (`policies.json`):** `shipping`, `returns`, `warranty`, `privacy`, `terms`. Har ek ka `title` aur `body` (paragraphs ki list). Agar na dein to maujooda template wala text rahega.
- **Shipping zones (`settings.json` mein `shipping_zones`):** `city_or_region`, `rate`, `eta_days` (O). Na dein to ek flat rate rahega.
- **Demo users (`users.json`, optional):** 1 admin aur 2 customers: `name`, `email`, `role`, aur password. **Asli password mat dein**, koi fake jaisa `Demo12345!`.

---

## 14. MongoDB ki URI (jab aap tayyar hon)

1. [MongoDB Atlas](https://www.mongodb.com/atlas) par free cluster (M0) banayein.
2. **Database Access** mein ek naya user banayein, jis ke paas sirf is database ke read/write ke haq hon.
3. **Network Access** mein `0.0.0.0/0` allow karein (Vercel ke liye zaroori hai).
4. **Connect → Drivers** se string copy karein, aisi hogi: `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`.
5. **Mujhe chat mein bhejne ke bajaye** ise project ki `.env.local` file mein is tarah likh dein:
   ```
   MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   MONGODB_DB=icare
   ```
   (`.env.local` GitHub par nahi jati.) Vercel par yahi dono variables **Project Settings → Environment Variables** mein bhi daalne honge.
6. Test ke baad password badal dein (rotate).

### MongoDB mein kaun si collections banengi

| Collection | Kis cheez ka data |
|---|---|
| `categories`, `brands`, `products` | Catalogue (packages bhi `products` mein) |
| `projects` | Projects |
| `resources`, `faqs`, `testimonials`, `team`, `solutions`, `policies` | Website ka mawad |
| `settings` | Ek document: company, bank, tax, shipping, home page ke alfaaz |
| `users`, `orders`, `quotes`, `quote_revisions`, `audit` | Customers, orders, quotations (pehle SQLite mein thay) |

---

## 15. Final checklist (bhejne se pehle)

- [ ] Har JSON file valid hai (kisi online "JSON validator" se check kar lein)
- [ ] Har `sku` aur `slug` alag hai
- [ ] Product ki `category` aur `brand` wohi `slug` hain jo categories.json / brands.json mein hain
- [ ] Har taswir ka rasta JSON mein likha hai aur wo file `images/` mein maujood hai
- [ ] Taswiren size ke usool par poori utarti hain
- [ ] Sab fake cheezon par `"demo": true` hai
- [ ] Koi asli password, asli key, asli bank account ya asli log ka naam nahi
