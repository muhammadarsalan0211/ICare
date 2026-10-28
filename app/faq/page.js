import { FAQ } from "@/lib/content.js";
import PageHeader from "@/components/PageHeader.jsx";

export const metadata = { title: "Frequently asked questions" };

export default function Faq() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <>
      <PageHeader eyebrow="Help" title={"Frequently asked questions"}></PageHeader>
      <div className="container-x max-w-5xl py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="mt-6 space-y-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="card group p-4"><summary className="cursor-pointer font-semibold text-navy">{q}</summary><p className="mt-2 text-muted">{a}</p></details>
        ))}
      </div>
    </div>
    </>
  );
}
