import Link from "next/link";

export default function Logo({ className = "h-12", light = false, onDark = false }) {
  return (
    <Link href="/" aria-label="iCare Technology home" className="inline-flex shrink-0 items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.svg" alt="iCare Technology" width={1540} height={810} className={`logo-img w-auto ${className} ${light ? "rounded bg-white p-1" : ""} ${onDark ? "logo-img-light" : ""}`} />
    </Link>
  );
}
