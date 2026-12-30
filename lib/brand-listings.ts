import { supabase, supabaseUrl } from "./supabase";
import {
  BRAND_SEED,
  PROJECT_SEED,
  comDomain,
  isRetiredBrand,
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

export type BrandPlacementChoice = {
  name: string;
  domain: string;
  placement: BrandPlacement;
};

type PlacementRow = {
  domain: string;
  placement: string;
  sort_order: number | null;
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

async function loadPlacementOverrides() {
  const overrides = new Map<string, { placement: BrandPlacement; sortOrder: number | null }>();
  const { data, error } = await supabase
    .from("brand_placements")
    .select("domain, placement, sort_order");
  if (error || !data) return overrides;
  for (const row of data as PlacementRow[]) {
    if (row.placement === "top" || row.placement === "more") {
      overrides.set(row.domain, {
        placement: row.placement,
        sortOrder:
          typeof row.sort_order === "number" && Number.isInteger(row.sort_order)
            ? row.sort_order
            : null,
      });
    }
  }
  return overrides;
}

async function loadAddedListings() {
  const { data, error } = await supabase
    .from("brand_listings")
    .select(
      "name, domain, url, image_path, image_width, image_height, background, placement",
    )
    .order("created_at", { ascending: true });
  if (error || !data) return [] as BrandListingRow[];
  return (data as BrandListingRow[]).filter(
    (row) =>
      !SEED_DOMAINS.has(row.domain) && !isRetiredBrand(row.name, row.domain),
  );
}

function resolvedPlacement(
  domain: string,
  fallback: BrandPlacement,
  overrides: Map<string, { placement: BrandPlacement; sortOrder: number | null }>,
) {
  return overrides.get(domain)?.placement ?? fallback;
}

function orderGroup<T extends { defaultIndex: number; sortOrder: number | null }>(
  entries: T[],
) {
  const hasSavedOrder = entries.some((entry) => entry.sortOrder != null);
  if (!hasSavedOrder) {
    return [...entries].sort((a, b) => a.defaultIndex - b.defaultIndex);
  }
  return [...entries].sort((a, b) => {
    const aOrder = a.sortOrder ?? Number.MAX_SAFE_INTEGER;
    const bOrder = b.sortOrder ?? Number.MAX_SAFE_INTEGER;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return a.defaultIndex - b.defaultIndex;
  });
}

export async function loadBrandPage(seedTop: ShareCard[], seedMore: ShareCard[]) {
  const [overrides, added] = await Promise.all([
    loadPlacementOverrides(),
    loadAddedListings(),
  ]);

  const entries = [
    ...seedTop.map((card, index) => ({
      card,
      defaultIndex: index,
      placement: resolvedPlacement(card.domain, "top", overrides),
      sortOrder: overrides.get(card.domain)?.sortOrder ?? null,
    })),
    ...seedMore.map((card, index) => ({
      card,
      defaultIndex: seedTop.length + index,
      placement: resolvedPlacement(card.domain, "more", overrides),
      sortOrder: overrides.get(card.domain)?.sortOrder ?? null,
    })),
    ...added.map((row, index) => ({
      card: rowToShareCard(row),
      defaultIndex: seedTop.length + seedMore.length + index,
      placement: resolvedPlacement(row.domain, row.placement, overrides),
      sortOrder: overrides.get(row.domain)?.sortOrder ?? null,
    })),
  ].filter((entry) => !isRetiredBrand(entry.card.name, entry.card.domain));

  const top = orderGroup(entries.filter((entry) => entry.placement === "top"));
  const more = orderGroup(entries.filter((entry) => entry.placement === "more"));
  const ordered = [...top, ...more];

  return {
    top: ordered.map((entry) => entry.card),
    more: [] as ShareCard[],
    choices: ordered.map((entry) => ({
      name: entry.card.name,
      domain: entry.card.domain,
      placement: "top" as const,
    })),
  };
}

export async function listedBrandDomains() {
  const domains = new Set(
    [...SEED_DOMAINS].filter((domain) => !isRetiredBrand(undefined, domain)),
  );
  const added = await loadAddedListings();
  for (const row of added) {
    if (!isRetiredBrand(row.name, row.domain)) domains.add(row.domain);
  }
  return domains;
}
