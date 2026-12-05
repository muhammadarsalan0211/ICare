import { SplitWords, Reveal } from "./Motion.jsx";

// Slim "dawn strip" used at the top of inner pages: night sky warming to a glowing horizon, a slow light sweep,
// and a large faded section word behind the title (decorative, taken from the eyebrow).
export default function PageHeader({ eyebrow, title, children, crumbs }) {
  const word = typeof eyebrow === "string" ? eyebrow : typeof title === "string" ? title.split(" ")[0] : "";
  return (
    <section className="relative isolate overflow-hidden bg-night text-white">
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#060e20_0%,#0c1832_55%,#2a2a47_82%,#7a4326_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(44rem_15rem_at_82%_135%,rgb(245_167_18/0.65),transparent_70%),radial-gradient(30rem_14rem_at_8%_140%,rgb(255_122_26/0.3),transparent_70%)]" />
      <div className="grid-lines absolute inset-0 -z-10 opacity-40" />
      <div className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/4 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" style={{ animation: "strip-sweep 11s ease-in-out infinite" }} aria-hidden />
      {word && <span aria-hidden className="outline-text pointer-events-none absolute -bottom-[0.18em] right-[-0.04em] -z-10 select-none whitespace-nowrap font-display text-[clamp(6rem,3rem+14vw,14rem)] font-extrabold uppercase leading-none tracking-[-0.05em] opacity-[0.16] [--stroke:#fff] xl:text-[13rem]">{word}</span>}
      <div className="container-x relative py-12 sm:py-16 lg:py-20">
        {crumbs && <nav aria-label="Breadcrumb" className="mb-4 text-sm text-white/70">{crumbs}</nav>}
        {eyebrow && <p className="eyebrow !text-accent">{eyebrow}</p>}
        <h1 className="max-w-3xl text-balance font-display text-[clamp(2.2rem,1.4rem+3.4vw,4rem)] font-extrabold leading-[1] tracking-[-0.04em] xl:text-[4.2rem]"><SplitWords text={title} /></h1>
        {children && <Reveal delay={0.25} className="mt-4 max-w-2xl text-lg text-white/80">{children}</Reveal>}
      </div>
    </section>
  );
}
