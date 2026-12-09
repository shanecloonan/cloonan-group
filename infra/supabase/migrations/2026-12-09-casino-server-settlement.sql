-- Signed-in casino bets resolve on the server.
--
-- The browser anon key could call casino_apply_balance_mutation and credit
-- any balance, and it could insert its own casino_sessions rows. This
-- migration:
--   * keeps active server seeds in casino_seed_secrets (no client read)
--   * records casino_settlements and casino_house_pnl from the service role
--   * copies already-settled casino_sessions into casino_settlements
--   * lets anon and authenticated read their own settlement rows
--   * ranks settlements plus any settled session that has no settlement row
--   * stops anon and authenticated from writing sessions, actions, or balances
--
-- Requires the earlier casino migrations. Safe to re-run.
-- Do not apply from the app. Run it through the Supabase SQL editor or
-- `npm run db:migrate -- infra/supabase/migrations/2026-12-09-casino-server-settlement.sql`.

create table if not exists public.casino_seed_secrets (
  seed_pair_id  uuid primary key references public.casino_seed_pairs (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  server_seed   text not null,
  created_at    timestamptz not null default now()
);

create table if not exists public.casino_settlements (
  session_id    uuid primary key references public.casino_sessions (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  game_id       text not null,
  chain_id      text not null,
  token_symbol  text not null,
  stake         numeric(78, 0) not null,
  payout        numeric(78, 0) not null,
  pnl           numeric(78, 0) not null,
  created_at    timestamptz not null default now()
);

create index if not exists casino_settlements_user_idx
  on public.casino_settlements (user_id, created_at desc);
create index if not exists casino_settlements_game_idx
  on public.casino_settlements (game_id, created_at desc);

create table if not exists public.casino_house_pnl (
  day            date not null,
  game_id        text not null,
  token_symbol   text not null,
  session_count  bigint not null default 0,
  stake          numeric(78, 0) not null default 0,
  payout         numeric(78, 0) not null default 0,
  house_pnl      numeric(78, 0) not null default 0,
  primary key (day, game_id, token_symbol)
);

alter table public.casino_seed_secrets enable row level security;
alter table public.casino_settlements enable row level security;
alter table public.casino_house_pnl enable row level security;

revoke all on public.casino_seed_secrets from public, anon, authenticated;
revoke all on public.casino_house_pnl from public, anon, authenticated;
revoke insert, update, delete on public.casino_settlements from public, anon, authenticated;
grant select on public.casino_settlements to authenticated;
grant all on public.casino_seed_secrets to service_role;
grant all on public.casino_settlements to service_role;
grant all on public.casino_house_pnl to service_role;

drop policy if exists casino_settlements_own_read on public.casino_settlements;
create policy casino_settlements_own_read
  on public.casino_settlements
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Clients used to insert their own hands. Those rows fed the leaderboard.
-- Settlement rows are the source of truth now, and only the service role writes them.
drop policy if exists casino_sessions_own_write on public.casino_sessions;
drop policy if exists casino_actions_own_write on public.casino_actions;
revoke insert, update, delete on public.casino_sessions from public, anon, authenticated;
revoke insert, update, delete on public.casino_actions from public, anon, authenticated;
grant select on public.casino_sessions to anon, authenticated;
grant select on public.casino_actions to anon, authenticated;
grant all on public.casino_sessions to service_role;
grant all on public.casino_actions to service_role;

create or replace function public.casino_apply_balance_mutation(
  p_user_id         uuid,
  p_chain_id        text,
  p_token_symbol    text,
  p_token_address   text,
  p_token_decimals  smallint,
  p_op              text,
  p_delta           numeric,
  p_reason          text,
  p_session_id      uuid,
  p_tx_hash         text
)
returns json
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_row public.casino_balances%rowtype;
  v_role text;
begin
  -- PostgREST calls from the anon or user JWT stop here. The service role
  -- and a direct SQL session (null JWT) still apply deposits and settlements.
  v_role := coalesce(auth.jwt() ->> 'role', '');
  if v_role in ('anon', 'authenticated') then
    raise exception 'balance mutations are server-only';
  end if;

  if p_delta <= 0 then
    raise exception 'delta must be positive';
  end if;

  insert into public.casino_balances (user_id, chain_id, token_symbol, token_address, token_decimals, available, locked)
  values (p_user_id, p_chain_id, p_token_symbol, p_token_address, p_token_decimals, 0, 0)
  on conflict do nothing;

  select * into v_row from public.casino_balances
    where user_id = p_user_id and chain_id = p_chain_id
      and token_symbol = p_token_symbol and token_address = p_token_address
    for update;

  if p_op = 'credit' then
    update public.casino_balances set available = available + p_delta, updated_at = now()
      where user_id = p_user_id and chain_id = p_chain_id
        and token_symbol = p_token_symbol and token_address = p_token_address
      returning available, locked into v_row.available, v_row.locked;
  elsif p_op = 'lock' then
    if v_row.available < p_delta then raise exception 'insufficient available'; end if;
    update public.casino_balances
      set available = available - p_delta, locked = locked + p_delta, updated_at = now()
      where user_id = p_user_id and chain_id = p_chain_id
        and token_symbol = p_token_symbol and token_address = p_token_address
      returning available, locked into v_row.available, v_row.locked;
  elsif p_op = 'unlock' then
    if v_row.locked < p_delta then raise exception 'insufficient locked'; end if;
    update public.casino_balances
      set available = available + p_delta, locked = locked - p_delta, updated_at = now()
      where user_id = p_user_id and chain_id = p_chain_id
        and token_symbol = p_token_symbol and token_address = p_token_address
      returning available, locked into v_row.available, v_row.locked;
  elsif p_op = 'burn' then
    if v_row.locked < p_delta then raise exception 'insufficient locked'; end if;
    update public.casino_balances
      set locked = locked - p_delta, updated_at = now()
      where user_id = p_user_id and chain_id = p_chain_id
        and token_symbol = p_token_symbol and token_address = p_token_address
      returning available, locked into v_row.available, v_row.locked;
  else
    raise exception 'unknown op %', p_op;
  end if;

  insert into public.casino_balance_mutations
    (user_id, chain_id, token_symbol, token_address, op, delta, reason, session_id, tx_hash)
  values
    (p_user_id, p_chain_id, p_token_symbol, p_token_address, p_op, p_delta, p_reason, p_session_id, p_tx_hash);

  return json_build_object('available', v_row.available::text, 'locked', v_row.locked::text);
end
$fn$;

revoke all on function public.casino_apply_balance_mutation(uuid, text, text, text, smallint, text, numeric, text, uuid, text) from public, anon, authenticated;
grant execute on function public.casino_apply_balance_mutation(uuid, text, text, text, smallint, text, numeric, text, uuid, text) to service_role;

create or replace function public.casino_record_house_pnl(
  p_day date,
  p_game_id text,
  p_token_symbol text,
  p_stake numeric,
  p_payout numeric,
  p_house_pnl numeric
)
returns void
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_role text;
begin
  v_role := coalesce(auth.jwt() ->> 'role', '');
  if v_role in ('anon', 'authenticated') then
    raise exception 'house pnl is server-only';
  end if;

  insert into public.casino_house_pnl as h (day, game_id, token_symbol, session_count, stake, payout, house_pnl)
  values (p_day, p_game_id, p_token_symbol, 1, p_stake, p_payout, p_house_pnl)
  on conflict (day, game_id, token_symbol) do update set
    session_count = h.session_count + 1,
    stake = h.stake + excluded.stake,
    payout = h.payout + excluded.payout,
    house_pnl = h.house_pnl + excluded.house_pnl;
end
$fn$;

revoke all on function public.casino_record_house_pnl(date, text, text, numeric, numeric, numeric) from public, anon, authenticated;
grant execute on function public.casino_record_house_pnl(date, text, text, numeric, numeric, numeric) to service_role;

-- Copy settled sessions that predate server settlement. A row the server
-- already wrote is left in place, so re-running this file cannot double-count.
insert into public.casino_settlements (
  session_id, user_id, game_id, chain_id, token_symbol, stake, payout, pnl, created_at
)
select
  s.id,
  s.user_id,
  s.game_id,
  s.chain_id,
  s.token_symbol,
  s.stake,
  s.stake + public.casino_session_pnl(s.result),
  public.casino_session_pnl(s.result),
  s.updated_at
from public.casino_sessions s
where s.status = 'settled'
on conflict (session_id) do nothing;

-- Rankings count settlements, plus settled sessions that never got a row.
create or replace function public.casino_leaderboard_overall(
  p_limit int default 25,
  p_winners boolean default true
)
returns table (
  user_id uuid,
  display_label text,
  total_pnl numeric,
  session_count bigint,
  token_symbol text
)
language sql
security definer
set search_path = public
stable
as $$
  with hands as (
    select st.user_id, st.pnl, st.token_symbol
    from public.casino_settlements st
    union all
    select s.user_id, public.casino_session_pnl(s.result), s.token_symbol
    from public.casino_sessions s
    where s.status = 'settled'
      and not exists (
        select 1 from public.casino_settlements st where st.session_id = s.id
      )
  )
  select
    h.user_id,
    public.casino_display_label(h.user_id, p.display_name) as display_label,
    sum(h.pnl) as total_pnl,
    count(*)::bigint as session_count,
    max(h.token_symbol) as token_symbol
  from hands h
  left join public.casino_profiles p on p.user_id = h.user_id
  where coalesce(p.show_on_leaderboard, true)
  group by h.user_id, p.display_name
  having (p_winners and sum(h.pnl) > 0) or (not p_winners and sum(h.pnl) < 0)
  order by case when p_winners then sum(h.pnl) end desc nulls last,
           case when not p_winners then sum(h.pnl) end asc nulls last
  limit greatest(coalesce(p_limit, 25), 1);
$$;

create or replace function public.casino_leaderboard_losers(p_limit int default 25)
returns table (
  user_id uuid,
  display_label text,
  total_pnl numeric,
  session_count bigint,
  token_symbol text
)
language sql
security definer
set search_path = public
stable
as $$
  select * from public.casino_leaderboard_overall(p_limit, false);
$$;

create or replace function public.casino_leaderboard_records(
  p_limit int default 25,
  p_kind text default 'biggest_win'
)
returns table (
  session_id uuid,
  user_id uuid,
  display_label text,
  game_id text,
  stake numeric,
  pnl numeric,
  token_symbol text,
  settled_at timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  with hands as (
    select
      st.session_id,
      st.user_id,
      st.game_id,
      st.stake,
      st.pnl,
      st.token_symbol,
      st.created_at as settled_at
    from public.casino_settlements st
    union all
    select
      s.id,
      s.user_id,
      s.game_id,
      s.stake,
      public.casino_session_pnl(s.result),
      s.token_symbol,
      s.updated_at
    from public.casino_sessions s
    where s.status = 'settled'
      and not exists (
        select 1 from public.casino_settlements st where st.session_id = s.id
      )
  )
  select
    h.session_id,
    h.user_id,
    public.casino_display_label(h.user_id, p.display_name) as display_label,
    h.game_id,
    h.stake,
    h.pnl as pnl,
    h.token_symbol,
    h.settled_at
  from hands h
  left join public.casino_profiles p on p.user_id = h.user_id
  where coalesce(p.show_on_leaderboard, true)
    and (
      (p_kind = 'biggest_win' and h.pnl > 0)
      or (p_kind = 'biggest_loss' and h.pnl < 0)
    )
  order by
    case when p_kind = 'biggest_loss' then h.pnl end asc nulls last,
    case when p_kind <> 'biggest_loss' then h.pnl end desc nulls last
  limit greatest(coalesce(p_limit, 25), 1);
$$;

create or replace function public.casino_public_bet_feed(p_limit int default 50)
returns table (
  session_id uuid,
  game_id text,
  stake numeric,
  pnl numeric,
  token_symbol text,
  display_label text,
  settled_at timestamptz,
  is_public boolean
)
language sql
security definer
set search_path = public
stable
as $$
  with hands as (
    select
      st.session_id,
      st.user_id,
      st.game_id,
      st.stake,
      st.pnl,
      st.token_symbol,
      st.created_at as settled_at
    from public.casino_settlements st
    union all
    select
      s.id,
      s.user_id,
      s.game_id,
      s.stake,
      public.casino_session_pnl(s.result),
      s.token_symbol,
      s.updated_at
    from public.casino_sessions s
    where s.status = 'settled'
      and not exists (
        select 1 from public.casino_settlements st where st.session_id = s.id
      )
  )
  select
    h.session_id,
    h.game_id,
    h.stake,
    h.pnl as pnl,
    h.token_symbol,
    case
      when coalesce(p.show_on_leaderboard, true) then
        public.casino_display_label(h.user_id, p.display_name)
      else 'Private table'
    end as display_label,
    h.settled_at,
    coalesce(p.show_on_leaderboard, true) as is_public
  from hands h
  left join public.casino_profiles p on p.user_id = h.user_id
  order by h.settled_at desc
  limit greatest(coalesce(p_limit, 50), 1);
$$;

grant execute on function public.casino_leaderboard_overall(int, boolean) to anon, authenticated;
grant execute on function public.casino_leaderboard_losers(int) to anon, authenticated;
grant execute on function public.casino_leaderboard_records(int, text) to anon, authenticated;
grant execute on function public.casino_public_bet_feed(int) to anon, authenticated;
