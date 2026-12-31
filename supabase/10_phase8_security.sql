-- Phase 8: security hardening. Run once in the SQL Editor (safe to run again).
begin;

-- 1. Visitors no longer see who posted a request (user_id is left out)
revoke select on public.series_requests from anon, authenticated;
grant select (id, title, format, notes, status, upvotes, created_at)
  on public.series_requests to anon, authenticated;

-- 2. The app never edits profiles, so nobody needs to
revoke update (username, avatar_url) on public.profiles from authenticated;

-- 3. At most 5 requests per user in 24 hours (admins are not limited)
create or replace function private.limit_series_requests()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if private.is_admin() then
    return new;
  end if;
  -- One insert at a time per user, so parallel requests cannot slip past
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
  if (select count(*) from public.series_requests
      where user_id = new.user_id and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'request_limit';
  end if;
  return new;
end;
$$;

revoke execute on function private.limit_series_requests() from public;

drop trigger if exists series_requests_limit on public.series_requests;
create trigger series_requests_limit
  before insert on public.series_requests
  for each row execute function private.limit_series_requests();

commit;
