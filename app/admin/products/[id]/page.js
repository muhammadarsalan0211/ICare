import { notFound } from "next/navigation";
import { getDb } from "@/lib/mongo.js";
import { requirePerm } from "@/lib/auth.js";
import { getCategories, getBrands, invalidateCatalogCache } from "@/lib/catalog.js";
import ProductForm from "@/components/ProductForm.jsx";

export const metadata = { title: "Edit product" };

// /admin/products/new and /admin/products/<SKU> share this page.
export default async function EditProduct({ params }) {
  await requirePerm("products");
  const { id } = await params;
  let product = null;
  if (id !== "new") {
    const row = await (await getDb()).collection("products").findOne({ _id: decodeURIComponent(id) });
    if (!row) notFound();
    const { _id, ...rest } = row;
    product = { ...rest, id: _id, created_at: undefined, updated_at: undefined };
  }
  invalidateCatalogCache();
  const [categories, brands] = await Promise.all([getCategories(), getBrands()]);
  return (
    <div>
      <h1 className="h-section mb-5">{product ? `Edit ${product.name}` : "Add product"}</h1>
      <ProductForm product={product} categories={categories.map(({ slug, name }) => ({ slug, name }))} brands={brands.map(({ slug, name }) => ({ slug, name }))} />
    </div>
  );
}
