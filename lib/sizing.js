// Indicative solar sizing, shared by the home-page calculator and /builder so both always agree.
// Monthly kWh = bill / tariff; daily kWh = monthly / 30; array kW = daily kWh / (peak sun hours x performance ratio);
// panels = array kW / panel rating, rounded up. This is a planning estimate, not a design.
export const DEFAULT_ASSUMPTIONS = { bill: 40000, tariff: 50, sun: 5, pr: 75, panelW: 550, area: 2.6 };

const num = (v, d) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);

export function estimate(a = {}) {
  const d = DEFAULT_ASSUMPTIONS;
  const monthlyKwh = num(a.bill, 0) / num(a.tariff, d.tariff);
  const kw = monthlyKwh / 30 / (num(a.sun, d.sun) * (num(a.pr, d.pr) / 100));
  const panels = Math.max(1, Math.ceil((kw * 1000) / num(a.panelW, d.panelW)));
  const actualKw = (panels * num(a.panelW, d.panelW)) / 1000;
  const roof = Math.ceil(panels * num(a.area, d.area));
  return { monthlyKwh, kw, panels, actualKw, roof };
}
