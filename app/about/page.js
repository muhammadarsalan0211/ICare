import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";
import Img from "@/components/Img.jsx";
import Testimonials from "@/components/Testimonials.jsx";
import { getCompany, getSettings, getTeam, getTestimonials } from "@/lib/site.js";

export const metadata = { title: "About us" };
export const dynamic = "force-dynamic";

export default async function About() {
  const [company, settings, team, testimonials] = await Promise.all([getCompany(), getSettings(), getTeam(), getTestimonials()]);
  const story = (settings.about_story || `${company.tagline}. We supply solar panels, inverters, batteries and mounting systems, and prepare formal quotations for residential, commercial and industrial projects.`).split(/\n{2,}/);
  return (
    <>
      <PageHeader eyebrow="Company" title={`About ${company.name}`}>{settings.about_mission}</PageHeader>
      <div className="container-x max-w-5xl py-12">
        <div className="space-y-4 text-lg text-muted">{story.map((p, i) => <p key={i}>{p}</p>)}</div>
        <h2 className="mt-10 font-display text-xl font-bold text-navy">How we work</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-foreground/90">
          <li>Products show the specifications and warranty exactly as entered by our catalogue team.</li>
          <li>Fixed-price items can be bought online; everything else goes through a written quotation.</li>
          <li>Every quotation is itemised, dated and revisable, and you can download it as a PDF.</li>
        </ul>

        {team.length > 0 && (
          <section className="mt-14" aria-labelledby="team">
            <h2 id="team" className="font-display text-2xl font-bold text-navy">The team</h2>
            <ul className="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-4">
              {team.map((m) => (
                <li key={m.id} className="card overflow-hidden">
                  <div className="aspect-square bg-surface"><Img src={m.photo} alt={m.name} className="h-full w-full object-cover" fallback={<div className="h-full w-full bg-gradient-to-br from-navy-700 to-ink" />} /></div>
                  <div className="p-4"><p className="font-semibold text-navy">{m.name}</p><p className="text-sm text-accent-700">{m.role}</p><p className="mt-1 text-xs text-muted">{m.bio}</p></div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {testimonials.length > 0 && (
          <section className="mt-14" aria-labelledby="say">
            <h2 id="say" className="font-display text-2xl font-bold text-navy">What customers say</h2>
            <div className="mt-6"><Testimonials items={testimonials} /></div>
          </section>
        )}
        <Link href="/contact" className="btn-primary mt-10">Contact us</Link>
      </div>
    </>
  );
}
