import BuilderClient from "@/components/BuilderClient.jsx";
import PageHeader from "@/components/PageHeader.jsx";
import { getProduct } from "@/lib/catalog.js";

export const metadata = { title: "Solar system builder", description: "Estimate the solar array size for your electricity use, with every assumption shown." };
export const dynamic = "force-dynamic";

export default async function Builder() {
  const p = await getProduct("pnl-550m");
  const panel = p && !p.quote_only && p.price != null ? { id: p.id, price: p.price } : null;
  return (
    <>
      <PageHeader eyebrow="Plan" title={"Solar system builder"}>Enter your electricity use to get an indicative system size. Change any assumption to see how the result moves.</PageHeader>
      <div className="container-x py-12">
      <BuilderClient panel={panel} />
    </div>
    </>
  );
}
