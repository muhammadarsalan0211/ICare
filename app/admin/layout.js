import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser, isStaff, can } from "@/lib/auth.js";

export const metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  const u = await requireUser();
  if (!isStaff(u)) redirect("/account");
  const nav = [
    ["/admin", "Dashboard", true],
    ["/admin/products", "Products & stock", can(u, "products")],
    ["/admin/catalog", "Categories & brands", can(u, "products")],
    ["/admin/orders", "Orders", can(u, "orders")],
    ["/admin/quotes", "Quotations", can(u, "quotes")],
    ["/admin/customers", "Users & roles", can(u, "users")],
    ["/admin/audit", "Audit log", can(u, "users")],
  ].filter((n) => n[2]);
  return (
    <div className="container-x grid gap-6 py-6 lg:grid-cols-[13rem_1fr]">
      <nav aria-label="Admin" className="card h-fit p-2">
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">{u.role.replace("_", " ")}</p>
        <ul className="flex gap-1 overflow-x-auto lg:flex-col">
          {nav.map(([h, l]) => <li key={h}><Link href={h} className="block whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-navy hover:bg-surface">{l}</Link></li>)}
        </ul>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
