import crypto from "node:crypto";

// DEMO DATA ONLY. Product names, specs and prices are placeholders so the
// platform can be exercised end-to-end. Replace via Admin > Products before launch.
export function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

const categories = [
  ["solar-panels", "Solar Panels", "Mono and bifacial modules for homes and plants"],
  ["inverters", "Inverters", "On-grid, hybrid and off-grid inverters"],
  ["batteries", "Batteries", "Lithium and lead-acid energy storage"],
  ["solar-packages", "Solar Packages", "Complete ready-to-quote systems"],
  ["mounting", "Mounting Structures", "Roof and ground mounting hardware"],
  ["accessories", "Cables & Accessories", "DC cable, connectors, protection"],
];
const brands = [
  ["icare", "iCare"],
  ["demo-solar", "Demo Solar"],
  ["demo-volt", "Demo Volt"],
];

// [sku, name, cat, brand, price|null, quoteOnly, stock, warranty, featured, specs, description]
const products = [
  ["PNL-550M", "550W Monocrystalline Solar Panel", "solar-panels", "demo-solar", 24500, 0, 240, "12-year product, 25-year performance", 1, { "Rated power": "550 W", Cells: "144 half-cut mono", Efficiency: "21.3 %", Dimensions: "2279 x 1134 x 35 mm" }, "High-efficiency half-cut mono PERC module suited to residential and commercial rooftops."],
  ["PNL-600B", "600W Bifacial Dual-Glass Panel", "solar-panels", "demo-solar", 28900, 0, 120, "12-year product, 30-year performance", 1, { "Rated power": "600 W", Type: "Bifacial dual glass", Efficiency: "22.0 %", Dimensions: "2384 x 1134 x 35 mm" }, "Bifacial dual-glass module for ground-mount and commercial installations."],
  ["PNL-450M", "450W Monocrystalline Solar Panel", "solar-panels", "icare", 19800, 0, 300, "10-year product, 25-year performance", 0, { "Rated power": "450 W", Cells: "108 half-cut mono", Efficiency: "20.8 %" }, "Compact module for space-constrained rooftops."],
  ["INV-5H", "5kW Hybrid Inverter", "inverters", "demo-volt", 215000, 0, 40, "5 years", 1, { "Rated output": "5 kW", Type: "Hybrid (grid + battery)", "MPPT inputs": "2", "Battery voltage": "48 V" }, "Single-phase hybrid inverter with battery support and grid-tie operation."],
  ["INV-10H", "10kW Three-Phase Hybrid Inverter", "inverters", "demo-volt", 395000, 0, 18, "5 years", 1, { "Rated output": "10 kW", Phase: "Three-phase", "MPPT inputs": "2", "Battery voltage": "48 V" }, "Three-phase hybrid inverter for larger homes and small businesses."],
  ["INV-3G", "3kW On-Grid String Inverter", "inverters", "icare", 98000, 0, 55, "5 years", 0, { "Rated output": "3 kW", Type: "On-grid", Phase: "Single" }, "Grid-tied string inverter for net-metering systems."],
  ["INV-50C", "50kW Commercial String Inverter", "inverters", "demo-volt", null, 1, 6, "5 years", 0, { "Rated output": "50 kW", Phase: "Three-phase", Type: "On-grid" }, "Commercial string inverter. Pricing by quotation."],
  ["BAT-5L", "5.12kWh Lithium Battery (LiFePO4)", "batteries", "icare", 340000, 0, 30, "10 years", 1, { Capacity: "5.12 kWh", Chemistry: "LiFePO4", Voltage: "51.2 V", Cycles: "6000" }, "Wall or rack-mount LiFePO4 battery for hybrid systems."],
  ["BAT-10L", "10.24kWh Lithium Battery Rack", "batteries", "icare", 640000, 0, 14, "10 years", 0, { Capacity: "10.24 kWh", Chemistry: "LiFePO4", Voltage: "51.2 V" }, "Rack-mount lithium storage for larger homes."],
  ["BAT-200T", "200Ah Tubular Deep-Cycle Battery", "batteries", "demo-volt", 62000, 0, 80, "2 years", 0, { Capacity: "200 Ah", Voltage: "12 V", Chemistry: "Tubular lead-acid" }, "Deep-cycle tubular battery for off-grid and UPS use."],
  ["PKG-5K", "5kW Residential Hybrid Solar Package", "solar-packages", "icare", null, 1, 0, "Per component", 1, { "System size": "5 kW", Panels: "10 x 550W", Inverter: "5kW hybrid", Storage: "Optional" }, "Indicative residential package; final design and price by quotation."],
  ["PKG-10K", "10kW Home & Small Business Package", "solar-packages", "icare", null, 1, 0, "Per component", 0, { "System size": "10 kW", Panels: "18 x 550W", Inverter: "10kW hybrid" }, "Indicative package; final design and price by quotation."],
  ["MNT-ROOF", "Aluminium Roof Mounting Kit (per panel)", "mounting", "icare", 6500, 0, 500, "10 years", 0, { Material: "Anodised aluminium", "Wind rating": "per site survey" }, "Rail and clamp kit for pitched or flat roofs."],
  ["MNT-GRD", "Galvanised Ground-Mount Structure", "mounting", "icare", null, 1, 0, "10 years", 0, { Material: "Hot-dip galvanised steel" }, "Custom ground-mount structure sized per project."],
  ["CAB-6DC", "6mm² DC Solar Cable (per metre)", "accessories", "demo-solar", 320, 0, 4000, "Product warranty", 0, { "Cross-section": "6 mm²", Rating: "1500 V DC" }, "Double-insulated DC solar cable."],
  ["ACC-MC4", "MC4-Compatible Connector Pair", "accessories", "demo-solar", 450, 0, 2000, "Product warranty", 0, { Rating: "1000 V DC" }, "Weather-sealed connector pair."],
];

export function seed(db) {
  const insCat = db.prepare("INSERT INTO categories (slug,name,blurb,sort) VALUES (?,?,?,?)");
  categories.forEach((c, i) => insCat.run(c[0], c[1], c[2], i));
  const insBrand = db.prepare("INSERT INTO brands (slug,name) VALUES (?,?)");
  brands.forEach((b) => insBrand.run(...b));
  const catId = (s) => db.prepare("SELECT id FROM categories WHERE slug=?").get(s).id;
  const brandId = (s) => db.prepare("SELECT id FROM brands WHERE slug=?").get(s).id;
  const ins = db.prepare(`INSERT INTO products (sku,slug,name,description,category_id,brand_id,price,quote_only,stock,warranty,specs,featured)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
  for (const p of products) {
    ins.run(p[0], p[0].toLowerCase(), p[1], p[10], catId(p[2]), brandId(p[3]), p[4], p[5], p[6], p[7], JSON.stringify(p[9]), p[8]);
  }
  const adminPw = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  db.prepare("INSERT INTO users (email,name,password_hash,role) VALUES (?,?,?,?)")
    .run(process.env.ADMIN_EMAIL || "admin@icare.local", "Administrator", hashPassword(adminPw), "super_admin");
}
