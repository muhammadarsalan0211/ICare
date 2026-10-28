const pkr = new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 });
export const money = (n) => (n == null ? "Request a quote" : pkr.format(n));
export const dateFmt = (s) => new Date(s.includes("T") || s.includes("Z") ? s : s.replace(" ", "T") + "Z").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
