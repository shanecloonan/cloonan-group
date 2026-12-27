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
  {
    name: "4th Capital",
    desc: "We worship money as the one true god.",
    site: "www.4thcapital.com",
  },
  { name: "KNA Partners", desc: "Law firm.", site: "www.knapartners.com" },
  { name: "TenX Casino", desc: "Casino and gaming.", site: "www.tenxcasino.com" },
  { name: "File Display", desc: "Internal tooling SaaS platform." },
  { name: "NIL Enterprise", desc: "The name, image, and likeness experts." },
  { name: "ABY Global", desc: "Global holdings and ventures.", site: "www.abyglobal.com" },
  { name: "Beigefield", desc: "Real Estate Holdings.", site: "www.beigefield.com" },
  { name: "Salmon Salad", desc: "Salmon Salad.", site: "www.salmonsalad.com" },
  {
    name: "BusinessVend",
    desc: "The world's #1 small business marketplace.",
    site: "www.businessvend.com",
  },
  {
    name: "Top Parlays",
    desc: "All the top parlays in one place.",
    site: "www.topparlays.com",
  },
  { name: "Dakbot", desc: "Dakbot.", site: "www.dakbot.com" },
  {
    name: "RandomPPL",
    desc: "Anonymous chat with random strangers.",
    site: "www.randomppl.com",
  },
  {
    name: "Daeland",
    desc: "Territorial Acquisition Initiative.",
    site: "www.daeland.com",
  },
  {
    name: "SDK",
    desc: "Technology Company.",
    site: "www.sdktechnology.com",
  },
  {
    name: "AX Defense",
    desc: "Defense contractor: tactical drones, firearm parts, advanced engineering, and cybersecurity for the US government.",
    site: "www.axdefense.com",
  },
  {
    name: "Pennwater",
    desc: "Water brand.",
    site: "www.pennwater.com",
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

/**
 * The ten operating projects. Matched case-insensitively against the
 * brand name with spaces removed, or the .com domain stem.
 */
const PROJECT_KEYS = new Set([
  "antlergear",
  "globesheet",
  "tvnnews",
  "tenxcasino",
  "witresearch",
  "pfpchain",
  "stockfud",
  "daily2x",
  "everyonesinfo",
  "usdbill",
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
