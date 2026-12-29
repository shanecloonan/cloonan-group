-- ============================================================================
-- Saved order for /brands groups
-- ============================================================================
--
-- sort_order is null until someone reorders a group. Brands with no saved
-- order keep the default order. A placement row may exist for order alone
-- only when placement is also stored, so writes always include the brand's
-- current placement.
--
-- Idempotent. Re-running is a no-op.
-- ============================================================================

alter table public.brand_placements
  add column if not exists sort_order integer
  check (sort_order is null or (sort_order >= 0 and sort_order < 10000));

create index if not exists brand_placements_sort_idx
  on public.brand_placements (placement, sort_order);
