import BasketView from "@/components/BasketView.jsx";
import PageHeader from "@/components/PageHeader.jsx";

export const metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageHeader eyebrow="Cart" title={"Your cart"}></PageHeader>
      <div className="container-x py-12">
      <BasketView kind="cart" />
    </div>
    </>
  );
}
