import test from "node:test";
import assert from "node:assert/strict";
import { computeTotals } from "../../lib/pricing.js";
import { cleanLines, isEmail, isPhone, clean } from "../../lib/validate.js";

test("totals: subtotal, flat shipping under threshold", () => {
  const t = computeTotals([{ unit_price: 10000, qty: 3 }], { taxRate: 0 });
  assert.deepEqual(t, { subtotal: 30000, discount: 0, shipping: 2500, tax: 0, total: 32500 });
});
test("totals: flat shipping applies at any order size (no free-delivery rule)", () => {
  assert.equal(computeTotals([{ unit_price: 500000, qty: 1 }], { taxRate: 0 }).shipping, 2500);
});
test("totals: tax is rounded to whole rupees on discounted subtotal", () => {
  const t = computeTotals([{ unit_price: 1001, qty: 1 }], { discount: 1, shipping: 0, taxRate: 0.18 });
  assert.equal(t.tax, 180);
  assert.equal(t.total, 1180);
});
test("totals: discount cannot exceed subtotal or go negative", () => {
  assert.equal(computeTotals([{ unit_price: 100, qty: 1 }], { discount: 999, shipping: 0, taxRate: 0 }).total, 0);
  assert.equal(computeTotals([{ unit_price: 100, qty: 1 }], { discount: -50, shipping: 0, taxRate: 0 }).discount, 0);
});
test("totals: empty cart is zero with no shipping", () => {
  assert.equal(computeTotals([], { taxRate: 0 }).total, 0);
});

test("cleanLines (ids are SKUs) merges duplicates and drops bad rows", () => {
  const r = cleanLines([{ id: "PNL-550M", qty: 2 }, { id: "PNL-550M", qty: 3 }, { id: "bad id!", qty: 1 }, { id: "INV-5H", qty: 0 }, { id: "", qty: 1 }, { id: 7, qty: 1 }, { id: "BAT-5L", qty: 99999 }]);
  assert.deepEqual(r, [{ id: "PNL-550M", qty: 5 }, { id: "BAT-5L", qty: 10000 }]);
  assert.deepEqual(cleanLines("nope"), []);
});
test("validators", () => {
  assert.ok(isEmail("a@b.co")); assert.ok(!isEmail("a b@c.com")); assert.ok(!isEmail("x@y"));
  assert.ok(isPhone("+92 300 1234567")); assert.ok(!isPhone("abc"));
  assert.equal(clean("  hi\u0000there  ", 20), "hi there");
});
