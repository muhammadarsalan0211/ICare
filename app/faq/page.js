import PageHeader from "@/components/PageHeader.jsx";
import { getFaqs } from "@/lib/site.js";

export const metadata = { title: "Frequently asked questions" };
export const dynamic = "force-dynamic";

export default async function Faq() {
  const faqs = await getFaqs();
  const groups = [...new Set(faqs.map((f) => f.group || "General"))];
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) };
  return (
    <>
      <PageHeader eyebrow="Help" title={"Frequently asked questions"}></PageHeader>
      <div className="container-x max-w-5xl py-12">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        {groups.map((g) => (
          <section key={g} className="mb-10" aria-labelledby={`g-${g}`}>
            <h2 id={`g-${g}`} className="font-display text-xl font-bold text-navy">{g}</h2>
            <div className="mt-4 space-y-3">
              {faqs.filter((f) => (f.group || "General") === g).map((f) => (
                <details key={f.id} className="card group p-4"><summary className="cursor-pointer font-semibold text-navy">{f.question}</summary><p className="mt-2 text-muted">{f.answer}</p></details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
