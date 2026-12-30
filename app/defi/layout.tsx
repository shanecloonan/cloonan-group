import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "MONEY",
  description: "MoneyFund DeFi contracts, wallets, and dividend tools.",
};

export default function DefiLayout({ children }: { children: ReactNode }) {
  return children;
}
