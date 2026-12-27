import type { Metadata } from "next";
import CompanyChart from "../company-chart";

export const metadata: Metadata = {
  title: "About | MoneyFund",
  description:
    "MoneyFund entity structure — vault, nexus, and projects.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-brand-950">
      <CompanyChart />
    </div>
  );
}
