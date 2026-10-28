import { db } from "@/lib/db.js";
import { requirePerm } from "@/lib/auth.js";

export const metadata = { title: "Audit log" };

export default async function Audit() {
  await requirePerm("users");
  const rows = db.prepare("SELECT a.*, u.email FROM audit a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.id DESC LIMIT 200").all();
  return (
    <div>
      <h1 className="h-section">Audit log</h1>
      <div className="card mt-5 overflow-x-auto">
        <table className="w-full min-w-[36rem] text-sm">
          <thead className="bg-surface text-left text-navy"><tr><th className="p-3">When (UTC)</th><th className="p-3">Who</th><th className="p-3">Action</th><th className="p-3">Detail</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id} className="border-t border-line"><td className="p-3 whitespace-nowrap">{r.created_at}</td><td className="p-3">{r.email || "guest"}</td><td className="p-3">{r.action}</td><td className="p-3">{r.detail}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
