-- ============================================================================
-- Placement overrides for /brands
-- ============================================================================
--
-- Any listed brand, built-in or submitted, can be moved between the visible
-- top group and See more brands. A row here overrides the brand's default
-- placement. Brands with no row keep their current placement.
--
-- Anyone can read the choices. Only the service role can write. There is no
-- public delete path.
--
-- Idempotent. Re-running is a no-op.
-- ============================================================================

create table if not exists public.brand_placements (
  domain      text primary key
              check (domain ~ '^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$'),
  placement   text not null
              check (placement in ('top', 'more')),
  updated_at  timestamptz not null default now()
);

alter table public.brand_placements enable row level security;

revoke all on public.brand_placements from anon, authenticated;
grant select on public.brand_placements to anon, authenticated;
grant all on public.brand_placements to service_role;

drop policy if exists brand_placements_public_read on public.brand_placements;
create policy brand_placements_public_read
  on public.brand_placements
  for select
  to anon, authenticated
  using (true);
