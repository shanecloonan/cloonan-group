"use client";

import type { ReactNode } from "react";
import Navbar from "./navbar";
import { WalletProvider } from "@/lib/wallet-context";

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <WalletProvider>
      <Navbar />
      <div className="pt-14">{children}</div>
    </WalletProvider>
  );
}
