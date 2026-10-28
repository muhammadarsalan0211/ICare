import { notFound } from "next/navigation";
import { db } from "@/lib/db.js";
import { requirePerm } from "@/lib/auth.js";
import { getCategories, getBrands } from "@/lib/catalog.js";
import ProductForm from "@/components/ProductForm.jsx";

export const metadata = { title: "Edit product" };

// /admin/products/new and /admin/products/<id> share this page.
export default async function EditProduct({ params }) {
  await requirePerm("products");
  const { id } = await params;
  let product = null;
  if (id !== "new") {
    const row = db.prepare("SELECT * FROM products WHERE id=?").get(Number(id));
    if (!row) notFound();
    product = { ...row, specs: JSON.parse(row.specs || "{}") };
  }
  return (
    <div>
      <h1 className="h-section mb-5">{product ? `Edit ${product.name}` : "Add product"}</h1>
      <ProductForm product={product} categories={getCategories()} brands={getBrands()} />
    </div>
  );
}
