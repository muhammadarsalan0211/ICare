import { COMPANY } from "@/lib/config.js";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/checkout", "/cart", "/order/", "/quote/", "/api/", "/reset/"] }],
    sitemap: `${COMPANY.site.replace(/\/$/, "")}/sitemap.xml`,
  };
}
