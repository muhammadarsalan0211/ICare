import Link from "next/link";
import PageHeader from "@/components/PageHeader.jsx";
import ProjectCard from "@/components/ProjectCard.jsx";
import { getProjects } from "@/lib/site.js";

export const metadata = { title: "Projects", description: "Solar installations across homes, businesses and plants." };
export const dynamic = "force-dynamic";

const TYPES = [["", "All"], ["residential", "Residential"], ["commercial", "Commercial"], ["industrial", "Industrial"]];

export default async function Projects({ searchParams }) {
  const sp = await searchParams;
  const type = TYPES.some(([v]) => v && v === sp.type) ? sp.type : "";
  const [all, projects] = await Promise.all([getProjects(), getProjects({ type })]);
  const totalKw = all.reduce((s, p) => s + (p.capacity_kw || 0), 0);
  return (
    <>
      <PageHeader eyebrow="Portfolio" title={"Projects"}>{all.length} installations totalling about {Math.round(totalKw)} kW, from small homes to factory roofs.</PageHeader>
      <div className="container-x py-12">
        <nav aria-label="Project type" className="flex flex-wrap gap-2">
          {TYPES.map(([v, l]) => (
            <Link key={l} href={v ? `/projects?type=${v}` : "/projects"} aria-current={v === type ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${v === type ? "border-navy bg-navy text-white" : "border-line text-navy hover:border-navy/40 hover:bg-surface"}`}>
              {l} <span className="opacity-60">{v ? all.filter((p) => p.type === v).length : all.length}</span>
            </Link>
          ))}
        </nav>
        {projects.length ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
        ) : <p className="mt-8 text-muted">No projects in this category yet.</p>}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface p-8">
          <div><h2 className="font-display text-xl font-bold text-navy">Planning something similar?</h2><p className="mt-1 text-muted">Tell us about your site and we will send an itemised quotation.</p></div>
          <Link href="/quote/new" className="btn-primary">Request a quotation</Link>
        </div>
      </div>
    </>
  );
}
