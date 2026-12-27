import type { Metadata } from "next";
import dynamic from "next/dynamic";

const AboutApp = dynamic(() => import("./about-app"));

export const metadata: Metadata = {
  title: "MoneyFund Docs",
  description:
    "MoneyFund docs — tri-layer launchpad, fee structure, contract details, and FAQ.",
  robots: { index: false, follow: false },
};

export default function DocsPage() {
  return <AboutApp />;
}
