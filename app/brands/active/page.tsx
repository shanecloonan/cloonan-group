import type { Metadata } from "next";
import { loadAddedBrandCards } from "@/lib/brand-listings";
import ShareCards, { BRAND_CARDS, PROJECT_CARDS } from "../share-cards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Active Brands | MoneyFund",
  description: `Cloonan Group brands: ${[...PROJECT_CARDS, ...BRAND_CARDS].map((card) => card.name).join(", ")}.`,
};

export default async function ActiveBrandsPage() {
  const added = await loadAddedBrandCards();
  return (
    <div className="min-h-screen bg-brand-950">
      <ShareCards addedTop={added.top} addedMore={added.more} />
    </div>
  );
}
