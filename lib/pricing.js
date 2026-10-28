import { RULES } from "./config.js";

// All money is integer PKR; never trust client-sent amounts.
export function computeTotals(lines, { discount = 0, shipping, taxRate = RULES.taxRate } = {}) {
  const subtotal = lines.reduce((s, l) => s + l.unit_price * l.qty, 0);
  const disc = Math.min(Math.max(0, Math.round(discount)), subtotal);
  const ship = shipping ?? (subtotal === 0 ? 0 : RULES.flatShipping);
  const tax = Math.round((subtotal - disc) * taxRate);
  return { subtotal, discount: disc, shipping: ship, tax, total: subtotal - disc + ship + tax };
}

export const makeRef = (prefix) =>
  `${prefix}-${new Date().toISOString().slice(2, 10).replaceAll("-", "")}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
