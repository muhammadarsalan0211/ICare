"use client";
import { useActionState } from "react";

// fields: [{name, label, type, autoComplete, required}]
export default function AuthForm({ action, fields, submit, hidden = {} }) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="card space-y-4 p-6">
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {fields.map((f) => (
        <div key={f.name}>
          <label className="label" htmlFor={f.name}>{f.label}</label>
          <input id={f.name} name={f.name} type={f.type || "text"} autoComplete={f.autoComplete} required={f.required !== false} minLength={f.type === "password" ? 8 : undefined} className="input" />
        </div>
      ))}
      {state?.error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-danger">{state.error}</p>}
      {state?.ok && <p role="status" className="rounded bg-green-50 p-3 text-sm text-ok">{state.ok}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Please wait…" : submit}</button>
    </form>
  );
}
