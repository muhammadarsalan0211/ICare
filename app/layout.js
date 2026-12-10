import { Sora, Manrope } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider.jsx";
import Header from "@/components/Header.jsx";
import Footer from "@/components/Footer.jsx";
import AssistantWidget from "@/components/AssistantWidget.jsx";
import SmoothScroll from "@/components/SmoothScroll.jsx";
import Intro from "@/components/Intro.jsx";
import SiteBackdrop from "@/components/SiteBackdrop.jsx";
import { COMPANY } from "@/lib/config.js";

const display = Sora({ variable: "--font-sora", subsets: ["latin"], display: "swap", weight: ["500", "600", "700", "800"] });
const body = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });

export const metadata = {
  metadataBase: new URL(COMPANY.site),
  title: { default: "iCare Technology | Solar panels, inverters, batteries & quotations", template: "%s | iCare Technology" },
  description: "Shop solar panels, inverters, batteries and complete systems, or request a formal quotation for residential, commercial and industrial projects.",
  openGraph: { type: "website", siteName: "iCare Technology" },
};

export const viewport = { width: "device-width", initialScale: 1, themeColor: "#0a1830" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        {/* Runs before first paint: skip the intro for repeat visits, reduced motion and automated browsers. */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(navigator.webdriver||sessionStorage.getItem('icare_intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.setAttribute('data-intro','skip')}catch(e){}" }} />
        <Intro />
        <SiteBackdrop />
        <CartProvider>
          <SmoothScroll />
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-accent focus:px-5 focus:py-3 focus:font-semibold">Skip to content</a>
          <Header />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
          <AssistantWidget />
        </CartProvider>
      </body>
    </html>
  );
}
