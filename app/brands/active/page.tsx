import type { Metadata } from "next";
import ShareCards, { BRAND_CARDS, PROJECT_CARDS } from "../share-cards";

export const metadata: Metadata = {
  title: "Active Projects And Brands | MoneyFund",
  description: `Cloonan Group projects: ${PROJECT_CARDS.map((card) => card.name).join(", ")}. Brands: ${BRAND_CARDS.map((card) => card.name).join(", ")}.`,
};

export default function ActiveBrandsPage() {
  return (
    <div className="min-h-screen bg-brand-950 pt-14">
      <ShareCards />
    </div>
  );
}
