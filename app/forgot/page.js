import AuthForm from "@/components/AuthForm.jsx";
import { requestReset } from "@/app/actions/auth.js";

export const metadata = { title: "Reset password", robots: { index: false } };

export default function Forgot() {
  return (
    <div className="container-x max-w-md py-12">
      <h1 className="h-section mb-6">Reset your password</h1>
      <AuthForm action={requestReset} submit="Send reset link" fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]} />
    </div>
  );
}
