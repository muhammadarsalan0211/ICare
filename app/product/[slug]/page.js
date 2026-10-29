import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, searchProducts } from "@/lib/catalog.js";
import { imgSrc } from "@/lib/images.js";
import ProductGallery from "@/components/ProductGallery.jsx";
import ProductCard from "@/components/ProductCard.jsx";
import AddButtons from "@/components/AddButtons.jsx";
import { money } from "@/lib/format.js";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const p = await getProduct((await params).slug);
  return p ? { title: p.seo_title || p.name, description: p.seo_description || p.description, alternates: { canonical: `/product/${p.slug}` } } : {};
}

export default async function ProductPage({ params }) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const related = (await searchProducts({ category: p.category_slug, pageSize: 5 })).items.filter((r) => r.id !== p.id).slice(0, 4);
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.sku, description: p.description,
    image: p.images.map(imgSrc),
    brand: p.brand_name ? { "@type": "Brand", name: p.brand_name } : undefined,
    ...(p.price != null && !p.quote_only ? { offers: { "@type": "Offer", priceCurrency: "PKR", price: p.price, availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } } : {}),
  };
  return (
    <div className="container-x py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:underline">Home</Link> / {p.category_slug === "solar-packages" ? <Link href="/packages" className="hover:underline">Solar packages</Link> : <><Link href="/shop" className="hover:underline">Shop</Link> / <Link href={`/shop?category=${p.category_slug}`} className="hover:underline">{p.category_name}</Link></>}
      </nav>
      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-2">
        <ProductGallery images={p.images} alt={p.image_alt || p.name} category={p.category_slug} />
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-muted">{p.brand_name} · SKU {p.sku}</p>
          <h1 className="h-section mt-1">{p.name}</h1>
          <p className="mt-4 text-3xl font-bold text-navy">{money(p.price)}</p>
          {!!p.quote_only && <p className="mt-1 text-sm text-muted">This product is sold by quotation. Add it to a quote and our team will respond with a formal price.</p>}
          <p className={`mt-2 text-sm font-medium ${p.stock > 0 || p.quote_only ? "text-ok" : "text-danger"}`}>{p.quote_only ? "Available by quotation" : p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}</p>
          <p className="mt-5 text-foreground/90">{p.description}</p>
          {p.highlights?.length > 0 && <ul className="mt-4 space-y-1.5 text-sm">{p.highlights.map((h) => <li key={h} className="flex gap-2"><span aria-hidden className="font-bold text-accent-700">✓</span>{h}</li>)}</ul>}
          <div className="mt-6"><AddButtons product={p} /></div>
          {p.warranty && <p className="mt-4 text-sm"><strong className="text-navy">Warranty:</strong> {p.warranty}</p>}
          {p.suitable_for && <p className="mt-1 text-sm"><strong className="text-navy">Suitable for:</strong> {p.suitable_for}</p>}
        </div>
      </div>

      {p.includes?.length > 0 && (
        <section className="mt-12 max-w-3xl" aria-labelledby="inc">
          <h2 id="inc" className="h-section !text-xl">What is included</h2>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">{p.includes.map((x) => <li key={x} className="card flex gap-2 p-3"><span aria-hidden className="font-bold text-accent-700">✓</span>{x}</li>)}</ul>
        </section>
      )}

      <section className="mt-12 max-w-3xl" aria-labelledby="specs">
        <h2 id="specs" className="h-section !text-xl">Specifications</h2>
        <table className="mt-4 w-full text-sm"><tbody>
          {Object.entries(p.specs).map(([k, v]) => (
            <tr key={k} className="border-b border-line"><th scope="row" className="w-1/3 py-2.5 pr-4 text-left font-medium text-navy">{k}</th><td className="py-2.5">{v}</td></tr>
          ))}
        </tbody></table>
        <p className="mt-3 text-xs text-muted">Specifications are as entered by the catalogue team. Confirm compatibility with our sales team before ordering.</p>
      </section>

      {related.length > 0 && (
        <section className="mt-14"><h2 className="h-section !text-xl">Related products</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div></section>
      )}
    </div>
  );
}
