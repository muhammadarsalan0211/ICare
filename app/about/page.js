import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";
import { COMPANY } from "@/lib/config.js";

export const metadata = { title: "About us" };

export default function About() {
  return (
    <>
      <PageHeader eyebrow="Company" title={`About ${COMPANY.name}`}></PageHeader>
      <div className="container-x max-w-5xl py-12">
      <p className="mt-4 text-lg text-muted">{COMPANY.tagline}. We supply solar panels, inverters, batteries and mounting systems, and prepare formal quotations for residential, commercial and industrial projects.</p>
      <h2 className="mt-8 text-xl font-bold text-navy">How we work</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-foreground/90">
        <li>Products show the specifications and warranty exactly as entered by our catalogue team.</li>
        <li>Fixed-price items can be bought online; everything else goes through a written quotation.</li>
        <li>Every quotation is itemised, dated and revisable, and you can download it as a PDF.</li>
      </ul>
      <p className="mt-8 rounded bg-surface p-4 text-sm text-muted">Company history, team and certifications are added here by the site owner once verified. We do not publish claims we cannot document.</p>
      <Link href="/contact" className="btn-primary mt-6">Contact us</Link>
    </div>
    </>
  );
}
