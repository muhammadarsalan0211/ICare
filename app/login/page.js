import Link from "next/link";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm.jsx";
import { login } from "@/app/actions/auth.js";
import { getUser } from "@/lib/auth.js";

export const metadata = { title: "Sign in", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Login({ searchParams }) {
  if (await getUser()) redirect("/account");
  const sp = await searchParams;
  return (
    <div className="container-x max-w-md py-12">
      <h1 className="h-section mb-6">Sign in</h1>
      {sp.reset && <p role="status" className="mb-4 rounded bg-green-50 p-3 text-sm text-ok">Password updated. Please sign in.</p>}
      <AuthForm action={login} submit="Sign in" hidden={{ next: typeof sp.next === "string" ? sp.next : "" }}
        fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }, { name: "password", label: "Password", type: "password", autoComplete: "current-password" }]} />
      <p className="mt-4 text-sm"><Link href="/forgot" className="text-navy underline">Forgot password?</Link> · <Link href="/register" className="text-navy underline">Create an account</Link></p>
    </div>
  );
}
