import CheckoutForm from "@/components/CheckoutForm.jsx";
import PageHeader from "@/components/PageHeader.jsx";
import { getUser } from "@/lib/auth.js";
import { PAYMENT_METHODS } from "@/lib/config.js";

export const metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Checkout() {
  const user = await getUser();
  return (
    <>
      <PageHeader eyebrow="Checkout" title={"Checkout"}></PageHeader>
      <div className="container-x py-12">
      <CheckoutForm user={user} methods={PAYMENT_METHODS} />
    </div>
    </>
  );
}
