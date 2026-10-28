import { db } from "@/lib/db.js";
import { requirePerm } from "@/lib/auth.js";
import { setRole } from "@/app/actions/admin.js";
import { dateFmt } from "@/lib/format.js";

export const metadata = { title: "Users & roles" };
const ROLES = ["customer", "support", "order_manager", "sales_manager", "inventory_manager", "product_manager", "super_admin"];

export default async function Customers() {
  const me = await requirePerm("users");
  const users = db.prepare("SELECT id,name,email,company,role,created_at FROM users ORDER BY id DESC LIMIT 300").all();
  return (
    <div>
      <h1 className="h-section">Users & roles</h1>
      <div className="card mt-5 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="bg-surface text-left text-navy"><tr><th className="p-3">User</th><th className="p-3">Joined</th><th className="p-3">Role</th></tr></thead>
          <tbody>{users.map((u) => (
            <tr key={u.id} className="border-t border-line">
              <td className="p-3">{u.name}<span className="block text-xs text-muted">{u.email}{u.company ? ` · ${u.company}` : ""}</span></td>
              <td className="p-3">{dateFmt(u.created_at)}</td>
              <td className="p-3">{u.id === me.id ? <span>{u.role} (you)</span> : (
                <form action={setRole.bind(null, u.id)} className="flex gap-2">
                  <label className="sr-only" htmlFor={`r${u.id}`}>Role for {u.name}</label>
                  <select id={`r${u.id}`} name="role" defaultValue={u.role} className="input !py-1.5">{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
                  <button className="text-sm font-medium text-navy underline">Save</button></form>)}</td>
            </tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
