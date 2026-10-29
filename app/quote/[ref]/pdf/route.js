import PDFDocument from "pdfkit";
import fs from "node:fs";
import path from "node:path";
import { getUser } from "@/lib/auth.js";
import { canView } from "@/lib/access.js";
import { getQuote, QUOTE_STATUS } from "@/lib/quotes.js";
import { getCompany } from "@/lib/site.js";

export const runtime = "nodejs";

const NAVY = "#11284c", GREY = "#5b6475";
// pdfkit's built-in Helvetica has no currency glyphs; amounts are written as "PKR 1,234".
const pkr = (n) => `PKR ${Math.round(n).toLocaleString("en-US")}`;

export async function GET(req, { params }) {
  const { ref } = await params;
  const COMPANY = await getCompany();
  const email = new URL(req.url).searchParams.get("e") || "";
  const q = getQuote(ref);
  if (!canView(q, await getUser(), email) || q.status === "requested" || !q.priced) return new Response("Not found", { status: 404 });

  const doc = new PDFDocument({ size: "A4", margin: 48, info: { Title: `Quotation ${q.ref}`, Author: COMPANY.name } });
  const chunks = [];
  doc.on("data", (c) => chunks.push(c));
  const done = new Promise((r) => doc.on("end", r));

  // Logo is SVG; pdfkit can't render it directly, so the wordmark is set in text.
  doc.fillColor(NAVY).font("Helvetica-Bold").fontSize(22).text(COMPANY.name);
  doc.font("Helvetica").fontSize(9).fillColor(GREY).text(`${COMPANY.address}  |  ${COMPANY.email}  |  ${COMPANY.phone}`);
  doc.moveDown(1.2);
  doc.fillColor(NAVY).font("Helvetica-Bold").fontSize(16).text("QUOTATION");
  doc.font("Helvetica").fontSize(10).fillColor("#000")
    .text(`Reference: ${q.ref}   Revision: ${q.revision}`)
    .text(`Status: ${QUOTE_STATUS[q.status]}`)
    .text(`Issued: ${q.created_at.slice(0, 10)}${q.valid_until ? `   Valid until: ${q.valid_until}` : ""}`);
  doc.moveDown(0.6);
  doc.font("Helvetica-Bold").text("Prepared for");
  doc.font("Helvetica").text([q.name, q.company, q.email, q.phone].filter(Boolean).join("\n"));
  doc.moveDown();

  const x = [48, 290, 340, 430];
  const row = (y, cells, bold) => {
    doc.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(9).fillColor(bold ? NAVY : "#000");
    doc.text(cells[0], x[0], y, { width: 235 });
    doc.text(cells[1], x[1], y, { width: 45, align: "right" });
    doc.text(cells[2], x[2], y, { width: 85, align: "right" });
    doc.text(cells[3], x[3], y, { width: 117, align: "right" });
  };
  let y = doc.y;
  row(y, ["Item", "Qty", "Unit", "Amount"], true);
  y += 16; doc.moveTo(48, y - 3).lineTo(547, y - 3).strokeColor("#dfe2e7").stroke();
  for (const i of q.items) {
    if (y > 740) { doc.addPage(); y = 48; }
    row(y, [`${i.name}\n${i.sku}`, String(i.qty), pkr(i.unit_price), pkr(i.unit_price * i.qty)]);
    y += 30;
  }
  doc.moveTo(48, y).lineTo(547, y).strokeColor("#dfe2e7").stroke(); y += 8;
  const t = q.totals;
  const line = (label, val, bold) => { row(y, ["", "", label, val], bold); y += 15; };
  line("Subtotal", pkr(t.subtotal));
  if (t.discount) line("Discount", `-${pkr(t.discount)}`);
  line("Shipping", pkr(t.shipping));
  if (t.tax) line("Tax", pkr(t.tax));
  line("Total", pkr(t.total), true);

  doc.fillColor(GREY).font("Helvetica").fontSize(8.5).text(
    [q.notes && `Notes: ${q.notes}`, "Prices are in Pakistani Rupees. This quotation is valid until the date shown and is subject to stock availability and our terms of sale."].filter(Boolean).join("\n\n"),
    48, y + 20, { width: 499 });
  doc.end();
  await done;
  return new Response(Buffer.concat(chunks), { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="${q.ref}.pdf"` } });
}
