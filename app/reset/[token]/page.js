import AuthForm from "@/components/AuthForm.jsx";
import { resetPassword } from "@/app/actions/auth.js";

export const metadata = { title: "Choose a new password", robots: { index: false } };

export default async function Reset({ params }) {
  const { token } = await params;
  return (
    <div className="container-x max-w-md py-12">
      <h1 className="h-section mb-6">Choose a new password</h1>
      <AuthForm action={resetPassword} submit="Update password" hidden={{ token }}
        fields={[{ name: "password", label: "New password (8+ characters)", type: "password", autoComplete: "new-password" }]} />
    </div>
  );
}
