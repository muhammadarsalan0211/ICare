import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/PageHeader.jsx";
import { searchProducts, getShopCategories, getBrands } from "@/lib/catalog.js";
import ProductCard from "@/components/ProductCard.jsx";

export const metadata = { title: "Shop solar products" };
export const dynamic = "force-dynamic";

export default async function Shop({ searchParams }) {
  const sp = await searchParams;
  const get = (k) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) || "";
  if (get("category") === "solar-packages") redirect("/packages");
  const page = Math.max(1, parseInt(get("page")) || 1);
  const { items, total, pages } = await searchProducts({
    q: get("q"), category: get("category"), brand: get("brand"), min: get("min"), max: get("max"),
    inStock: get("stock") === "1", sort: get("sort") || "newest", page,
  });
  const [cats, brands] = await Promise.all([getShopCategories(), getBrands()]);
  const qs = (over) => {
    const p = new URLSearchParams();
    for (const k of ["q", "category", "brand", "min", "max", "stock", "sort"]) if (get(k)) p.set(k, get(k));
    for (const [k, v] of Object.entries(over)) v ? p.set(k, v) : p.delete(k);
    return `/shop?${p}`;
  };
  const activeCat = cats.find((c) => c.slug === get("category"));

  return (
    <>
      <PageHeader eyebrow="Shop" title={activeCat ? activeCat.name : get("q") ? `Results for “${get("q")}”` : "All products"}></PageHeader>
      <div className="container-x py-12">
      <p className="mt-1 text-muted">{total} product{total === 1 ? "" : "s"}</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <form action="/shop" className="card h-fit space-y-4 p-4">
          <div><label className="label" htmlFor="q">Search</label><input id="q" name="q" defaultValue={get("q")} className="input" /></div>
          <div><label className="label" htmlFor="category">Category</label>
            <select id="category" name="category" defaultValue={get("category")} className="input"><option value="">All</option>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
          <div><label className="label" htmlFor="brand">Brand</label>
            <select id="brand" name="brand" defaultValue={get("brand")} className="input"><option value="">All</option>{brands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-2">
            <div><label className="label" htmlFor="min">Min PKR</label><input id="min" name="min" type="number" min="0" defaultValue={get("min")} className="input" /></div>
            <div><label className="label" htmlFor="max">Max PKR</label><input id="max" name="max" type="number" min="0" defaultValue={get("max")} className="input" /></div>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="stock" value="1" defaultChecked={get("stock") === "1"} /> Available now</label>
          <div><label className="label" htmlFor="sort">Sort by</label>
            <select id="sort" name="sort" defaultValue={get("sort") || "newest"} className="input">
              <option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="name">Name</option></select></div>
          <div className="flex gap-2"><button className="btn-primary flex-1">Apply</button><Link href="/shop" className="btn-outline">Reset</Link></div>
        </form>

        <div>
          {items.length === 0 ? (
            <div className="card p-10 text-center"><p className="font-semibold text-navy">No products match your filters.</p><Link href="/shop" className="btn-primary mt-4">Clear filters</Link></div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          )}
          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-8 flex flex-wrap justify-center gap-2">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={qs({ page: n > 1 ? String(n) : "" })} aria-current={n === page ? "page" : undefined}
                  className={`rounded-md border px-3.5 py-2 text-sm font-medium ${n === page ? "border-navy bg-navy text-white" : "border-line text-navy hover:bg-surface"}`}>{n}</Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </div>
    </>
  );
}
