import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";

export const metadata = { title: "Projects" };

export default function Projects() {
  return (
    <>
      <PageHeader eyebrow="Portfolio" title={"Projects"}></PageHeader>
      <div className="container-x max-w-5xl py-12">
      <div className="card mt-6 p-6">
        <p className="text-muted">No case studies are published yet. We only list projects that are real, completed and approved for publication by the customer, with verified figures.</p>
        <p className="mt-3 text-muted">Planning something similar? Tell us about it.</p>
        <Link href="/quote/new" className="btn-primary mt-4">Request a quotation</Link>
      </div>
    </div>
    </>
  );
}
