import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";

export const metadata = { title: "Resources", description: "Guides and tools for planning a solar purchase." };

const items = [
  ["Solar system builder", "/builder", "Estimate array size from your bill, with every assumption editable."],
  ["Compare products", "/compare", "Put specifications side by side before you decide."],
  ["Frequently asked questions", "/faq", "Ordering, quotations, payment and stock."],
  ["Warranty information", "/policies/warranty", "What is covered and how to claim."],
  ["Shipping and returns", "/policies/shipping", "Charges, timing and return terms."],
];

export default function Resources() {
  return (
    <>
      <PageHeader eyebrow="Learn" title={"Resources"}>Guides and tools for planning a solar purchase.</PageHeader>
      <div className="container-x py-12">
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([t, h, d]) => <li key={h}><Link href={h} className="card block h-full p-5 hover:border-navy hover:shadow-md"><span className="font-bold text-navy">{t}</span><span className="mt-1 block text-sm text-muted">{d}</span></Link></li>)}
      </ul>
    </div>
    </>
  );
}
