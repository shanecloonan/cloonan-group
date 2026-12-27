import type { Metadata } from "next";
import ShareCards from "./share-cards";

export const metadata: Metadata = {
  title: "Brands | MoneyFund",
  description:
    "MoneyFund projects and live project and brand share cards.",
};

export default function BrandsPage() {
  return (
    <div className="min-h-screen bg-brand-950">
      <ShareCards />
    </div>
  );
}
