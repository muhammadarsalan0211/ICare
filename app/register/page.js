import Link from "next/link";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm.jsx";
import { register } from "@/app/actions/auth.js";
import { getUser } from "@/lib/auth.js";

export const metadata = { title: "Create account", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Register() {
  if (await getUser()) redirect("/account");
  return (
    <div className="container-x max-w-md py-12">
      <h1 className="h-section mb-6">Create an account</h1>
      <AuthForm action={register} submit="Create account" fields={[
        { name: "name", label: "Full name", autoComplete: "name" },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "phone", label: "Phone (optional)", type: "tel", autoComplete: "tel", required: false },
        { name: "company", label: "Company (optional)", autoComplete: "organization", required: false },
        { name: "password", label: "Password (8+ characters)", type: "password", autoComplete: "new-password" },
      ]} />
      <p className="mt-4 text-sm">Already registered? <Link href="/login" className="text-navy underline">Sign in</Link></p>
    </div>
  );
}
