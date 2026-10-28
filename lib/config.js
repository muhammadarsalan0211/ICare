// Company details are PLACEHOLDERS. Replace with real details before launch.
export const COMPANY = {
  name: "iCare Technology",
  tagline: "Solar energy products, systems and quotations",
  email: process.env.NEXT_PUBLIC_COMPANY_EMAIL || "sales@example.com",
  phone: process.env.NEXT_PUBLIC_COMPANY_PHONE || "+92 000 0000000",
  address: process.env.NEXT_PUBLIC_COMPANY_ADDRESS || "Company address, City, Pakistan",
  site: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

// Business rules (configurable). Integer PKR amounts.
export const RULES = {
  currency: "PKR",
  taxRate: Number(process.env.TAX_RATE ?? 0), // e.g. 0.18 for 18% GST; 0 until configured
  flatShipping: 2500,
  quoteValidDays: 14,
};

// Payment methods that are actually operable without a gateway.
// Online card/wallet payments need a gateway integration + credentials (see CLAUDE.md).
export const PAYMENT_METHODS = [
  { id: "cod", label: "Cash on delivery", note: "Pay when your order is delivered." },
  { id: "bank", label: "Bank transfer", note: "Bank details are sent with your order confirmation. Order is held until payment is verified by our team." },
];
