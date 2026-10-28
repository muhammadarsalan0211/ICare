import Link from "next/link";

export const metadata = { title: "Quote list", robots: { index: false } };

// The "quote list" is the quotation basket; kept at /quote for clarity.
export default function Wishlist() {
  return (
    <div className="container-x py-8">
      <h1 className="h-section">Saved items</h1>
      <p className="mt-2 text-muted">Items you add to a quote are kept on this device. <Link href="/quote" className="font-medium text-navy underline">Open your quote list</Link>.</p>
    </div>
  );
}
