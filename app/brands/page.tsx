import type { Metadata } from "next";
import { loadAddedBrandCards } from "@/lib/brand-listings";
import ShareCards from "./share-cards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Brands | MoneyFund",
  description: "MoneyFund brands and live brand share cards.",
};

export default async function BrandsPage() {
  const added = await loadAddedBrandCards();
  return (
    <div className="min-h-screen bg-brand-950">
      <ShareCards addedTop={added.top} addedMore={added.more} />
    </div>
  );
}
