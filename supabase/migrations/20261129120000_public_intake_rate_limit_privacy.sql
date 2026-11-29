-- Public intake without login: rate-limit buckets must not keep personal data.
--
-- 1) App code now keys buckets by an HMAC of the IP / email, never the raw
--    value. Drop every existing bucket (some hold raw IPs / user ids). All
--    windows are <= 1 hour, so this only resets in-flight counters.
-- 2) consume_rate_limit purges buckets idle for longer than the window
--    (min 2 hours), so hashed keys do not pile up either.

truncate table public.rate_limit_buckets;

create index if not exists rate_limit_buckets_updated_at_idx
  on public.rate_limit_buckets (updated_at);

create or replace function public.consume_rate_limit(
  p_key text,
  p_limit integer,
  p_window_ms integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
  v_cutoff bigint;
  v_hits bigint[];
  v_kept bigint[];
begin
  if p_key is null or length(trim(p_key)) = 0 then
    return false;
  end if;
  if p_limit is null or p_limit < 1 or p_window_ms is null or p_window_ms < 1 then
    return false;
  end if;

  v_cutoff := v_now - p_window_ms;

  -- Housekeeping: idle buckets carry no live hits; remove them.
  delete from public.rate_limit_buckets
  where bucket_key <> p_key
    and updated_at < now() - greatest(
      interval '2 hours',
      make_interval(secs => p_window_ms / 1000.0)
    );

  insert into public.rate_limit_buckets (bucket_key, hits, updated_at)
  values (p_key, '{}'::bigint[], now())
  on conflict (bucket_key) do nothing;

  select hits into v_hits
  from public.rate_limit_buckets
  where bucket_key = p_key
  for update;

  select coalesce(array_agg(h order by h), '{}'::bigint[])
  into v_kept
  from unnest(coalesce(v_hits, '{}'::bigint[])) as h
  where h > v_cutoff;

  if coalesce(array_length(v_kept, 1), 0) >= p_limit then
    update public.rate_limit_buckets
    set hits = v_kept, updated_at = now()
    where bucket_key = p_key;
    return false;
  end if;

  update public.rate_limit_buckets
  set hits = v_kept || v_now, updated_at = now()
  where bucket_key = p_key;

  return true;
end;
$$;

revoke all on function public.consume_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer)
  to service_role;

comment on function public.consume_rate_limit(text, integer, integer) is
  'Atomically records a hit when under limit; returns true if allowed. Purges idle buckets. Keys are hashed by the app (no raw IP/email). Service role only.';
