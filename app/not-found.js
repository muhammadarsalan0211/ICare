import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="container-x py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent-700">404</p>
      <h1 className="h-section mt-2">We couldn’t find that page</h1>
      <p className="mt-3 text-muted">It may have moved, or the link may be incomplete.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/" className="btn-primary">Home</Link><Link href="/shop" className="btn-outline">Shop</Link></div>
    </div>
  );
}
