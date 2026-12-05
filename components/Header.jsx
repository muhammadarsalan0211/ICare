import Link from "next/link";
import Logo from "./Logo.jsx";
import { BasketLinks, DesktopNav, MobileMenu, HeaderFrame } from "./HeaderClient.jsx";
import { getUser, isStaff } from "@/lib/auth.js";
import { getShopCategories } from "@/lib/catalog.js";

// Desktop shows the short list; the mobile menu carries everything.
const DESKTOP_LINKS = [
  { href: "/packages", label: "Packages" },
  { href: "/builder", label: "System Builder" },
];
const ALL_LINKS = [
  { href: "/packages", label: "Packages" },
  { href: "/builder", label: "System Builder" },
  { href: "/resources", label: "Resources" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
const SOLUTIONS = [
  { href: "/solutions/residential", label: "Residential", blurb: "Rooftop systems sized for your home." },
  { href: "/solutions/commercial", label: "Commercial", blurb: "Shops, offices and institutions." },
  { href: "/solutions/industrial", label: "Industrial", blurb: "Large plants quoted through a structured RFQ." },
];

const icon = "inline-flex h-10 w-10 items-center justify-center rounded-full text-[color:var(--hdr-fg)] transition hover:bg-[var(--hdr-hover)]";

export default async function Header() {
  const user = await getUser();
  const categories = await getShopCategories();
  return (
    <HeaderFrame>
      {/* Fixed-height, three-zone bar: navigation left, logo centred, actions right. */}
      <div className="container-x grid h-[var(--hdr-h)] grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex items-center justify-start gap-1">
          <DesktopNav categories={categories} links={DESKTOP_LINKS} solutions={SOLUTIONS} />
          <MobileMenu categories={categories} solutions={SOLUTIONS} links={ALL_LINKS} />
        </div>

        <Logo className="h-[3.5rem] min-[400px]:h-[3.9rem] lg:h-[5.8rem]" />

        <div className="flex items-center justify-end gap-1">
          <Link href="/shop" aria-label="Search products" title="Search" className={`${icon} hidden sm:inline-flex`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          </Link>
          <BasketLinks />
          <Link href="/quote/new" className="btn-accent !hidden !px-5 !py-2.5 lg:!inline-flex">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden><path d="M7 3h8l4 4v14H7zM15 3v4h4M10 13h6M10 17h6" /></svg>
            <span className="xl:hidden">Bulk quote</span><span className="hidden xl:inline">Request bulk quote</span>
          </Link>
          <Link href={user ? (isStaff(user) ? "/admin" : "/account") : "/login"} className="btn-primary !px-2.5 !py-2.5 sm:!px-5">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5 sm:hidden" aria-hidden><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
            <span className="sr-only sm:not-sr-only">{user ? (isStaff(user) ? "Admin" : "Account") : "Sign in"}</span>
          </Link>
        </div>
      </div>
    </HeaderFrame>
  );
}
