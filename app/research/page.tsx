import type { Metadata } from "next";
import FundApp from "./fund-app";

export const metadata: Metadata = {
  title: "MoneyFund Research Desk",
  description:
    "MoneyFund research desk as of December 2026: ranked theses across chips, mines, meds, materials, tech, industries, stocks, real estate, construction and countries, with a bias toward underpriced early-money upside.",
};

export default function FundPage() {
  return <FundApp />;
}
