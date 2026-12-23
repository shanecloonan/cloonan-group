/** Exact-match .com domain: brand name lowercased, spaces removed. */
export function comDomain(name: string) {
  return `${name.replace(/\s+/g, "").toLowerCase()}.com`;
}

export type SubsidiarySeed = {
  name: string;
  desc: string;
  /** Link override on the same .com domain (e.g. its www host). Defaults to the .com domain. */
  site?: string;
  /** Set when the .com domain doesn't resolve. The domain still shows, unlinked. */
  unlinked?: boolean;
};

export const SUBSIDIARY_SEED: SubsidiarySeed[] = [
  { name: "Antler Gear", desc: "Premium Hunting Apparel & Gear." },
  {
    name: "Daily 2x",
    desc: "Free daily 2x pick, locked on Arweave. Public wins, losses, and streak.",
  },
  { name: "PFP Chain", desc: "Privacy-Funded Permanence.", site: "www.pfpchain.com" },
  { name: "TVN News", desc: "Fake news propaganda platform." },
  { name: "Saint Holland", desc: "", site: "www.saintholland.com" },
  {
    name: "Stock FUD",
    desc: "Write a headline, subheadline, or picture and share it as a parody of a financial newspaper.",
    site: "www.stockfud.com",
  },
  { name: "Dirt Shares", desc: "Fractionalized Land Investing." },
  { name: "Wynport", desc: "Casino and Sportsbook." },
  { name: "Wit Research", desc: "AI research lab.", site: "www.witresearch.com" },
  { name: "Vix Ventures", desc: "Venture Capital Partners." },
  { name: "TenX Casino", desc: "Casino and gaming.", site: "www.tenxcasino.com" },
  { name: "Glycell", desc: "Synthetic biology research." },
  { name: "Deltamorph", desc: "Genomic Discovery Lab." },
  { name: "Cheaper Brand", desc: "Knockoff products and Chinese bullshit." },
  { name: "Joint Pacific", desc: "" },
  { name: "DTV Sports", desc: "NIL Agency." },
  { name: "Chip Fab", desc: "Semiconductor Research." },
  { name: "FN Journal", desc: "" },
  { name: "RCO Real Estate", desc: "Real estate investment." },
  { name: "WEA Health", desc: "Health and wellness." },
  { name: "QD Mart", desc: "Online marketplace." },
  { name: "ANM Store", desc: "Online store." },
  { name: "Lynico", desc: "Cloonan Group brand." },
  {
    name: "AX Defense",
    desc: "Defense contractor: tactical drones, firearm parts, advanced engineering, and cybersecurity for the US government.",
    site: "www.axdefense.com",
  },
  {
    name: "USD Bill",
    desc: "USD Bill.",
    site: "www.usdbill.com",
  },
];

export function subsidiaryUrl(seed: SubsidiarySeed) {
  if (seed.unlinked) return undefined;
  return `https://${(seed.site ?? comDomain(seed.name)).toLowerCase()}`;
}
