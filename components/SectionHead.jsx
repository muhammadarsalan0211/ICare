import Link from "next/link";
import { Reveal, RevealHeading } from "./Motion.jsx";

// Eyebrow + large heading (one emphasised word) + optional link, shared by the home sections.
export default function SectionHead({ eyebrow, title, em, href, link, dark = false, className = "" }) {
  return (
    <Reveal className={className}>
      <p className={`eyebrow ${dark ? "!text-accent" : ""}`}>{eyebrow}</p>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <RevealHeading text={title} em={em} emClass={dark ? "text-accent" : "text-accent-700"} className={`h-section max-w-3xl ${dark ? "!text-white" : ""}`} />
        {href && <Link href={href} className={`link-u font-semibold ${dark ? "text-white" : "text-navy"}`}>{link} →</Link>}
      </div>
    </Reveal>
  );
}
