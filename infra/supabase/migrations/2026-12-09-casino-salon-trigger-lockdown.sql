-- Follow-up to the salon migrations. The two insert-trigger functions are
-- security definer and were left executable by PUBLIC. Triggers do not need
-- caller EXECUTE at fire time, so lock them down. Safe to re-run.
revoke all on function public.salon_tables_before_insert() from public, anon, authenticated;
revoke all on function public.salon_tables_after_insert() from public, anon, authenticated;

-- Pin search_path on the pure salon helpers (clears the mutable search_path lint).
alter function public.salon_pip(int) set search_path = pg_catalog;
alter function public.salon_banker_draws(int, int) set search_path = pg_catalog;
alter function public.salon_clean_name(text) set search_path = pg_catalog;
alter function public.salon_shift_stack(jsonb, text, int) set search_path = pg_catalog;
alter function public.salon_shift_stack_soft(jsonb, text, int) set search_path = pg_catalog;
