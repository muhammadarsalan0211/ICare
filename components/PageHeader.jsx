import { SplitWords, Reveal } from "./Motion.jsx";

// Dark gradient banner used at the top of inner pages.
export default function PageHeader({ eyebrow, title, children, crumbs }) {
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div className="absolute inset-0 bg-[radial-gradient(60rem_30rem_at_85%_-20%,rgb(27_58_107/0.9),transparent),radial-gradient(40rem_24rem_at_0%_120%,rgb(245_167_18/0.18),transparent)]" />
      <div className="grid-lines absolute inset-0 opacity-60" />
      <div className="container-x relative py-12 sm:py-16">
        {crumbs && <nav aria-label="Breadcrumb" className="mb-4 text-sm text-white/60">{crumbs}</nav>}
        {eyebrow && <p className="eyebrow !text-accent">{eyebrow}</p>}
        <h1 className="max-w-3xl text-balance font-display text-[clamp(2rem,1.4rem+2.6vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight"><SplitWords text={title} /></h1>
        {children && <Reveal delay={0.25} className="mt-4 max-w-2xl text-lg text-white/75">{children}</Reveal>}
      </div>
    </section>
  );
}
