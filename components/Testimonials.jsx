import Link from "next/link";

const Stars = ({ n }) => (
  <p className="flex gap-0.5 text-accent" aria-label={`${n} out of 5`}>
    {[1, 2, 3, 4, 5].map((i) => <svg key={i} viewBox="0 0 20 20" className={`h-4 w-4 ${i <= n ? "fill-current" : "fill-navy/15"}`} aria-hidden><path d="M10 1.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 15l-5.4 3 1.2-6L1.3 7.8l6.1-.7z" /></svg>)}
  </p>
);

// Customer quotes. Content is demo data until real, approved quotes are added in the database.
export default function Testimonials({ items = [] }) {
  if (!items.length) return null;
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
      {items.map((t) => (
        <figure key={t.id} className="card flex flex-col p-6">
          <Stars n={t.rating || 5} />
          <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground/90">“{t.quote}”</blockquote>
          <figcaption className="mt-5 border-t border-line pt-4 text-sm">
            <span className="block font-semibold text-navy">{t.name}</span>
            <span className="text-muted">{[t.role, t.city].filter(Boolean).join(", ")}</span>
            {t.project && <Link href={`/projects/${t.project}`} className="mt-2 block text-xs font-semibold text-accent-700 hover:underline">See the project →</Link>}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
