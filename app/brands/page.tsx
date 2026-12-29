import type { Metadata } from "next";
import { loadBrandPage } from "@/lib/brand-listings";
import ShareCards, { BRAND_CARDS, PROJECT_CARDS } from "./share-cards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Brands | MoneyFund",
  description: "MoneyFund brands and live brand share cards.",
};

export default async function BrandsPage() {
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
