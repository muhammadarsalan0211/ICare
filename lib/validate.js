// Small server-side input helpers. Every action validates; client checks are only UX.
export const clean = (v, max = 200) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
export const isEmail = (v) => /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(v);
export const isPhone = (v) => /^[+\d][\d\s\-()]{6,19}$/.test(v);

// Accepts [{id, qty}] from the client; returns a sanitised, de-duplicated list.
export function cleanLines(items, maxLines = 50) {
  if (!Array.isArray(items)) return [];
  const m = new Map();
  for (const it of items.slice(0, maxLines)) {
    const id = Number(it?.id), qty = Math.floor(Number(it?.qty));
    if (!Number.isInteger(id) || id <= 0 || !Number.isFinite(qty) || qty < 1) continue;
    m.set(id, Math.min((m.get(id) || 0) + qty, 10000));
  }
  return [...m].map(([id, qty]) => ({ id, qty }));
}
