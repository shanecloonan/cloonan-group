-- ============================================================================
-- Public brand listings added from /brands
-- ============================================================================
--
-- Visitors can submit a website URL. The server fetches that site's Open Graph
-- or Twitter card image, stores the image, and inserts a row here. Anyone can
-- read the listings. Only the service role can insert. There is no public
-- update or delete path.
--
-- Idempotent. Re-running is a no-op.
-- ============================================================================

create table if not exists public.brand_listings (
  id            uuid primary key default gen_random_uuid(),
  name          text not null
                check (char_length(name) between 1 and 80),
  domain        text not null
                check (domain ~ '^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$'),
  url           text not null
                check (url ~ '^https?://'),
  image_path    text not null,
  image_width   integer not null check (image_width > 0 and image_width <= 8000),
  image_height  integer not null check (image_height > 0 and image_height <= 8000),
  background    text not null default '#000000'
                check (background ~ '^#[0-9a-fA-F]{6}$'),
  placement     text not null
                check (placement in ('top', 'more')),
  created_at    timestamptz not null default now()
);

create unique index if not exists brand_listings_domain_uidx
  on public.brand_listings (domain);

create index if not exists brand_listings_placement_created_idx
  on public.brand_listings (placement, created_at);

alter table public.brand_listings enable row level security;

revoke all on public.brand_listings from anon, authenticated;
grant select on public.brand_listings to anon, authenticated;
grant all on public.brand_listings to service_role;

drop policy if exists brand_listings_public_read on public.brand_listings;
create policy brand_listings_public_read
  on public.brand_listings
  for select
  to anon, authenticated
  using (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'brand-share',
  'brand-share',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists brand_share_public_read on storage.objects;
create policy brand_share_public_read
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'brand-share');
