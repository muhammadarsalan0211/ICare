import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";
import { getCompany } from "@/lib/site.js";

export const metadata = { title: "Contact us" };
export const dynamic = "force-dynamic";

export default async function Contact() {
  const c = await getCompany();
  const rows = [
    ["Email", c.email, `mailto:${c.email}`],
    ["Phone", c.phone, `tel:${c.phone.replace(/\s/g, "")}`],
    ...(c.whatsapp ? [["WhatsApp", c.whatsapp, `https://wa.me/${c.whatsapp.replace(/\D/g, "")}`]] : []),
    ["Address", c.address],
    ...(c.hours ? [["Hours", c.hours]] : []),
  ];
  return (
    <>
      <PageHeader eyebrow="Get in touch" title={"Contact us"}></PageHeader>
      <div className="container-x max-w-5xl py-12">
        <dl className="card mt-6 divide-y divide-line">
          {rows.map(([k, v, h]) => (
            <div key={k} className="grid gap-1 p-4 sm:grid-cols-[8rem_1fr]"><dt className="font-semibold text-navy">{k}</dt><dd>{h ? <a className="underline" href={h}>{v}</a> : v}</dd></div>
          ))}
        </dl>
        <p className="mt-6 text-muted">For project pricing, the quotation form is the fastest route: it captures what our team needs to respond.</p>
        <Link href="/quote/new" className="btn-primary mt-4">Request a quotation</Link>
      </div>
    </>
  );
}
