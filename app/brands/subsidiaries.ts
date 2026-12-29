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
    name: "GlobeSheet",
    desc: "Explore the world. Select a country to open its profile.",
  },
  {
    name: "Vecey",
    desc: "Eau de parfum.",
    site: "www.vecey.com",
  },
  {
    name: "Aerdale",
    desc: "U.S. Drone Technologies.",
    site: "www.aerdale.com",
  },
  {
    name: "Deltamorph",
    desc: "Studio for hearing parts, writing songs, and producing on the soundboard.",
    site: "www.deltamorph.com",
  },
  {
    name: "Staten Richmond",
    desc: "Global Wealth Management.",
  },
  {
    name: "Everyonesinfo",
    desc: "Everyone's Information. The world's largest data broker.",
    site: "www.everyonesinfo.com",
  },
  {
    name: "AI Backing",
    desc: "The #1 source of AI funding in North America.",
    site: "www.aibacking.com",
  },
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
  { name: "THC5", desc: "The new way to get high. High-end laboratory cannabis." },
  { name: "Wit Research", desc: "AI research lab.", site: "www.witresearch.com" },
  { name: "KNA Partners", desc: "Law firm.", site: "www.knapartners.com" },
  { name: "TenX Casino", desc: "Casino and gaming.", site: "www.tenxcasino.com" },
  { name: "NIL Enterprise", desc: "The name, image, and likeness experts." },
  { name: "Dakbot", desc: "Dakbot.", site: "www.dakbot.com" },
  {
    name: "Daeland",
    desc: "Territorial Acquisition Initiative.",
    site: "www.daeland.com",
  },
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
  {
    name: "Dap Games",
    desc: "Pass-and-play mobile games and a first-person shooter.",
  },
  {
    name: "Rating Match",
    desc: "Live videos, looksmatched dating.",
  },
  {
    name: "Pittford",
    desc: "Pittford.",
  },
  {
    name: "RAV",
    desc: "Watch videos and listen to tracks on RAV.",
    site: "ravtv.com",
  },
  {
    name: "Vandeburg",
    desc: "Of the Fortress.",
  },
];

export function subsidiaryUrl(seed: SubsidiarySeed) {
  if (seed.unlinked) return undefined;
  return `https://${(seed.site ?? comDomain(seed.name)).toLowerCase()}`;
}

/**
 * Brands shown in the visible top group on /brands. Matched case-insensitively
 * against the brand name with spaces removed, or the .com domain stem.
 */
const PROJECT_KEYS = new Set([
  "antlergear",
  "globesheet",
  "vecey",
  "aerdale",
  "deltamorph",
  "statenrichmond",
  "aibacking",
  "pfpchain",
  "tvnnews",
  "saintholland",
  "stockfud",
  "witresearch",
  "tenxcasino",
  "axdefense",
  "dapgames",
  "pittford",
  "vandeburg",
]);

function listingKey(value: string) {
  return value.replace(/\s+/g, "").replace(/\.com$/i, "").toLowerCase();
}

export function isProject(seed: SubsidiarySeed) {
  return (
    PROJECT_KEYS.has(listingKey(seed.name)) ||
    PROJECT_KEYS.has(listingKey(comDomain(seed.name)))
  );
}

export const PROJECT_SEED = SUBSIDIARY_SEED.filter(isProject);
export const BRAND_SEED = SUBSIDIARY_SEED.filter((seed) => !isProject(seed));
