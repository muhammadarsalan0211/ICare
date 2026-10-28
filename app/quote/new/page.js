import QuoteForm from "@/components/QuoteForm.jsx";
import PageHeader from "@/components/PageHeader.jsx";
import { getUser } from "@/lib/auth.js";

export const metadata = { title: "Request a quotation", description: "Tell us about your project and receive a formal, itemised quotation." };
export const dynamic = "force-dynamic";

export default async function NewQuote() {
  const user = await getUser();
  return (
    <>
      <PageHeader eyebrow="Quotation" title={"Request a quotation"}>Share your requirements. Our team prepares a formal quotation you can review, accept, decline or ask us to revise.</PageHeader>
      <div className="container-x py-12">
      <QuoteForm user={user} />
    </div>
    </>
  );
}
