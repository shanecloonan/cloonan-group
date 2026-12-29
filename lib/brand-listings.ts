import { supabase, supabaseUrl } from "./supabase";
import {
  BRAND_SEED,
  PROJECT_SEED,
  comDomain,
  subsidiaryUrl,
  type SubsidiarySeed,
} from "@/app/brands/subsidiaries";
import type { ShareCard } from "@/app/brands/share-card-item";

export type BrandPlacement = "top" | "more";

export type BrandListingRow = {
  name: string;
  domain: string;
  url: string;
  image_path: string;
  image_width: number;
  image_height: number;
  background: string;
  placement: BrandPlacement;
};

export function listingDomain(seed: SubsidiarySeed) {
  const url = subsidiaryUrl(seed);
  const host = (seed.site ?? comDomain(seed.name)).toLowerCase();
  const raw = url ?? `https://${host}`;
  return raw
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "")
    .toLowerCase();
}

export const SEED_DOMAINS = new Set(
  [...PROJECT_SEED, ...BRAND_SEED].map(listingDomain),
);

export function brandImageUrl(path: string) {
  return `${supabaseUrl}/storage/v1/object/public/brand-share/${path}`;
}

export function rowToShareCard(row: BrandListingRow): ShareCard {
  return {
    name: row.name,
    domain: row.domain,
    url: row.url,
    image: brandImageUrl(row.image_path),
    width: row.image_width,
    height: row.image_height,
    background: row.background || "#000000",
  };
}

export async function loadAddedBrandCards() {
  const empty = { top: [] as ShareCard[], more: [] as ShareCard[] };
  const { data, error } = await supabase
    .from("brand_listings")
    .select(
      "name, domain, url, image_path, image_width, image_height, background, placement",
    )
    .order("created_at", { ascending: true });

  if (error || !data) return empty;

  const top: ShareCard[] = [];
  const more: ShareCard[] = [];
  for (const row of data as BrandListingRow[]) {
    if (SEED_DOMAINS.has(row.domain)) continue;
    const card = rowToShareCard(row);
    if (row.placement === "top") top.push(card);
    else more.push(card);
  }
  return { top, more };
}
