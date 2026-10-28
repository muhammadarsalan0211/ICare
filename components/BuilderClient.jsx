"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useBaskets } from "./CartProvider.jsx";
import { money } from "@/lib/format.js";

const num = (v, d) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);

export default function BuilderClient({ panel }) {
  const { add } = useBaskets();
  const router = useRouter();
  const [a, setA] = useState({ bill: 40000, tariff: 50, sun: 5, pr: 75, panelW: 550, area: 2.6, backup: 0 });
  const set = (k) => (e) => setA({ ...a, [k]: e.target.value });

  // Transparent estimate: monthly kWh -> daily kWh -> kW needed at (peak sun hours x performance ratio).
  const monthlyKwh = num(a.bill, 0) / num(a.tariff, 50);
  const dailyKwh = monthlyKwh / 30;
  const kw = dailyKwh / (num(a.sun, 5) * (num(a.pr, 75) / 100));
  const panels = Math.max(1, Math.ceil((kw * 1000) / num(a.panelW, 550)));
  const actualKw = (panels * num(a.panelW, 550)) / 1000;
  const roof = Math.ceil(panels * num(a.area, 2.6));
  const battery = num(a.backup, 0) > 0 ? num(a.backup, 0) : 0; // kWh the customer wants to back up

  const fields = [
    ["bill", "Average monthly electricity bill (PKR)", "1000"], ["tariff", "Your average tariff (PKR per kWh)", "0.5"],
    ["sun", "Peak sun hours per day", "0.1"], ["pr", "System performance ratio (%)", "1"],
    ["panelW", "Panel rating (W)", "5"], ["area", "Roof area per panel (m²)", "0.1"], ["backup", "Battery backup wanted (kWh, optional)", "0.5"],
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
      <form className="card grid gap-4 p-5 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()} aria-label="Inputs">
        {fields.map(([k, l, step]) => (
          <div key={k}><label className="label" htmlFor={k}>{l}</label><input id={k} type="number" inputMode="decimal" min="0" step={step} value={a[k]} onChange={set(k)} className="input" /></div>
        ))}
      </form>
      <div className="space-y-4">
        <section className="card p-5" aria-live="polite" aria-labelledby="res">
          <h2 id="res" className="text-lg font-bold text-navy">Indicative result</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-muted">Monthly use (est.)</dt><dd className="text-xl font-bold text-navy">{Math.round(monthlyKwh)} kWh</dd></div>
            <div><dt className="text-muted">Array size</dt><dd className="text-xl font-bold text-navy">{actualKw.toFixed(1)} kW</dd></div>
            <div><dt className="text-muted">Panels</dt><dd className="text-xl font-bold text-navy">{panels} × {num(a.panelW, 550)} W</dd></div>
            <div><dt className="text-muted">Roof area needed</dt><dd className="text-xl font-bold text-navy">≈ {roof} m²</dd></div>
            {battery > 0 && <div className="col-span-2"><dt className="text-muted">Battery capacity to discuss</dt><dd className="text-xl font-bold text-navy">≈ {battery} kWh usable</dd></div>}
          </dl>
          <div className="mt-4 flex flex-wrap gap-3">
            {panel && <button type="button" className="btn-primary !whitespace-normal !rounded-2xl text-center" onClick={() => { add("quote", panel.id, panels); router.push("/quote/new"); }}>Start a quote with these panels ({money(panel.price)} each)</button>}
            <Link href="/shop?category=inverters" className="btn-outline">Choose an inverter</Link>
          </div>
        </section>
        <section className="card p-5 text-sm text-muted" aria-labelledby="as">
          <h2 id="as" className="font-bold text-navy">How this is calculated</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Monthly kWh = bill ÷ tariff.</li>
            <li>Daily kWh = monthly kWh ÷ 30.</li>
            <li>Array kW = daily kWh ÷ (peak sun hours × performance ratio).</li>
            <li>Panels = array kW ÷ panel rating, rounded up.</li>
          </ol>
          <p className="mt-2">This is a planning estimate. It ignores shading, roof orientation, tilt, seasonal variation, net-metering rules and inverter sizing. Our engineers confirm every design before a quotation is issued. Inverter and battery sizing is not selected automatically.</p>
        </section>
      </div>
    </div>
  );
}
