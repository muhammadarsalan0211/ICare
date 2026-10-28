import BasketView from "@/components/BasketView.jsx";
import PageHeader from "@/components/PageHeader.jsx";

export const metadata = { title: "Your quote list", robots: { index: false } };

export default function QuoteList() {
  return (
    <>
      <PageHeader eyebrow="Quotation" title={"Your quote list"}></PageHeader>
      <div className="container-x py-12">
      <BasketView kind="quote" />
    </div>
    </>
  );
}
