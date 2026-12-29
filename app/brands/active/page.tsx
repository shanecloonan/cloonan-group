import type { Metadata } from "next";
import { loadBrandPage } from "@/lib/brand-listings";
import ShareCards, { BRAND_CARDS, PROJECT_CARDS } from "../share-cards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Active Brands | MoneyFund",
  description: `Cloonan Group brands: ${[...PROJECT_CARDS, ...BRAND_CARDS].map((card) => card.name).join(", ")}.`,
};

export default async function ActiveBrandsPage() {
  const page = await loadBrandPage(PROJECT_CARDS, BRAND_CARDS);
  return (
    <div className="min-h-screen bg-brand-950">
      <ShareCards
        topCards={page.top}
        moreCards={page.more}
        choices={page.choices}
      />
    </div>
  );
}
