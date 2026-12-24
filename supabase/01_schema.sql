-- Isekai Grimoire: Phase 1 schema, Row Level Security and grants
-- Run ONCE in Supabase Dashboard > SQL Editor.
-- It runs as one transaction: if any line fails, nothing is created.

begin;

-- Helper functions that must not be callable through the public API
create schema if not exists private;

-- ---------- TABLES ----------

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  username    text not null check (char_length(username) between 3 and 40),
  role        text not null default 'user' check (role in ('user', 'admin')),
  avatar_url  text
);

create table public.series (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  format_list   text[] not null
                check (cardinality(format_list) > 0
                       and format_list <@ array['Manga', 'Manhwa', 'Web Novel']),
  danger_rank   text not null check (danger_rank in ('S', 'A', 'B', 'C', 'D', 'E', 'F')),
  emblem_type   text not null default 'compass',
  official_links jsonb not null default '[]'
                check (jsonb_typeof(official_links) = 'array'),
  -- Shape: {"month_1":[{"text":"","source_format":"Manhwa","min_chapter":1}],
  --         "months_2_12":[], "year_2":[]}
  year_one_two_checklist jsonb not null default '{}'
                check (jsonb_typeof(year_one_two_checklist) = 'object'),
  created_at    timestamptz not null default now()
);

create table public.guide_notes (
  id             uuid primary key default gen_random_uuid(),
  series_id      uuid not null references public.series (id) on delete cascade,
  source_format  text not null check (source_format in ('Manga', 'Manhwa', 'Web Novel')),
  title          text not null,
  category       text not null check (category in (
                   'Secret Exploits', 'Alchemy & Cooking', 'Magic Mechanics',
                   'Economy & Survival', 'Faction Intel', 'Artifacts & Relics',
                   'Lore Timelines')),
  risk_level     text not null check (risk_level in ('Safe', 'High Mana Cost', 'Fatal if Failed')),
  prerequisites  jsonb not null default '[]' check (jsonb_typeof(prerequisites) = 'array'),
  steps          jsonb not null default '[]' check (jsonb_typeof(steps) = 'array'),
  citations      text,
  min_chapter    numeric not null check (min_chapter >= 0),
  update_chapter numeric,
  updated_intel  text,
  status         text not null default 'draft' check (status in ('draft', 'published')),
  created_at     timestamptz not null default now(),
  -- a retcon needs both a chapter and a text, and cannot come before the trick itself
  constraint retcon_pair check ((update_chapter is null) = (updated_intel is null)),
  constraint retcon_order check (update_chapter is null or update_chapter >= min_chapter)
);

create table public.note_votes (
  id         uuid primary key default gen_random_uuid(),
  note_id    uuid not null references public.guide_notes (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  vote_type  text not null check (vote_type in ('lifesaver', 'gamble')),
  unique (note_id, user_id)
);

create table public.series_requests (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title      text not null check (char_length(title) between 2 and 150),
  format     text not null check (format in ('Manga', 'Manhwa', 'Web Novel', 'Bug')),
  notes      text check (char_length(notes) <= 1000),
  status     text not null default 'Planned' check (status in ('Planned', 'In Progress', 'Done')),
  upvotes    integer not null default 0 check (upvotes >= 0),
  created_at timestamptz not null default now()
);

-- Extra table (not in the roadmap): stops one user upvoting a request many times
create table public.series_request_votes (
  request_id uuid not null references public.series_requests (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  primary key (request_id, user_id)
);

create table public.ai_usage_logs (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references public.profiles (id) on delete cascade,
  used_date date not null default ((now() at time zone 'utc')::date),
  count     integer not null default 0 check (count >= 0),
  unique (user_id, used_date)
);

create index guide_notes_series_idx on public.guide_notes (series_id, source_format, min_chapter);
create index guide_notes_category_idx on public.guide_notes (category) where status = 'published';

-- ---------- FUNCTIONS AND TRIGGERS ----------

create function private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Create a profile row on first login. The name is random so that a
-- Google account's real name is never shown by default.
create function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (new.id,
          'adventurer-' || substr(replace(new.id::text, '-', ''), 1, 12),
          new.raw_user_meta_data ->> 'avatar_url')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Profiles for anyone who signed in before this script ran
insert into public.profiles (id, username, avatar_url)
select id,
       'adventurer-' || substr(replace(id::text, '-', ''), 1, 12),
       raw_user_meta_data ->> 'avatar_url'
from auth.users
on conflict (id) do nothing;

create function private.sync_request_upvotes()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.series_requests set upvotes = upvotes + 1 where id = new.request_id;
  else
    update public.series_requests set upvotes = upvotes - 1 where id = old.request_id;
  end if;
  return null;
end;
$$;

create trigger series_request_votes_count
  after insert or delete on public.series_request_votes
  for each row execute function private.sync_request_upvotes();

-- Public vote totals without revealing who voted
create function public.get_vote_counts(note_ids uuid[])
returns table (note_id uuid, lifesaver bigint, gamble bigint)
language sql stable security definer set search_path = '' as $$
  select v.note_id,
         count(*) filter (where v.vote_type = 'lifesaver'),
         count(*) filter (where v.vote_type = 'gamble')
  from public.note_votes v
  join public.guide_notes n on n.id = v.note_id and n.status = 'published'
  where v.note_id = any (note_ids)
  group by v.note_id;
$$;

-- Atomically use one of today's 2 simulator checks. Returns false when used up.
-- "Today" is the UTC date (resets at 05:30 India time).
create function public.consume_ai_check()
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  used integer;
begin
  if auth.uid() is null then
    return false;
  end if;

  insert into public.ai_usage_logs as l (user_id, used_date, count)
  values (auth.uid(), (now() at time zone 'utc')::date, 1)
  on conflict (user_id, used_date)
    do update set count = l.count + 1 where l.count < 2
  returning l.count into used;

  return used is not null;
end;
$$;

-- ---------- ROW LEVEL SECURITY ----------

alter table public.profiles             enable row level security;
alter table public.series               enable row level security;
alter table public.guide_notes          enable row level security;
alter table public.note_votes           enable row level security;
alter table public.series_requests      enable row level security;
alter table public.series_request_votes enable row level security;
alter table public.ai_usage_logs        enable row level security;

-- profiles
create policy "read own profile or admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy "update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- series
create policy "anyone reads series" on public.series
  for select to anon, authenticated using (true);
create policy "admin manages series" on public.series
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- guide_notes
create policy "anyone reads published notes" on public.guide_notes
  for select to anon, authenticated using (status = 'published');
create policy "admin manages notes" on public.guide_notes
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- note_votes (published notes only)
create policy "read own votes" on public.note_votes
  for select to authenticated using (user_id = (select auth.uid()));
create policy "add own vote" on public.note_votes
  for insert to authenticated
  with check (user_id = (select auth.uid())
              and exists (select 1 from public.guide_notes n
                          where n.id = note_id and n.status = 'published'));
create policy "change own vote" on public.note_votes
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "remove own vote" on public.note_votes
  for delete to authenticated using (user_id = (select auth.uid()));

-- series_requests
create policy "anyone reads requests" on public.series_requests
  for select to anon, authenticated using (true);
create policy "create own request" on public.series_requests
  for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'Planned' and upvotes = 0);
create policy "admin updates requests" on public.series_requests
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes requests" on public.series_requests
  for delete to authenticated using ((select private.is_admin()));

-- series_request_votes
create policy "read own upvotes" on public.series_request_votes
  for select to authenticated using (user_id = (select auth.uid()));
create policy "add own upvote" on public.series_request_votes
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "remove own upvote" on public.series_request_votes
  for delete to authenticated using (user_id = (select auth.uid()));

-- ai_usage_logs: read only; writes happen only through consume_ai_check()
create policy "read own usage" on public.ai_usage_logs
  for select to authenticated using (user_id = (select auth.uid()));

-- ---------- GRANTS (required for the Data API) ----------

-- Start from zero, whatever the project's default settings are
revoke all on public.profiles, public.series, public.guide_notes, public.note_votes,
              public.series_requests, public.series_request_votes, public.ai_usage_logs
  from anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant all on public.profiles, public.series, public.guide_notes, public.note_votes,
             public.series_requests, public.series_request_votes, public.ai_usage_logs
  to service_role;

grant select on public.series, public.guide_notes, public.series_requests to anon, authenticated;

grant select on public.profiles to authenticated;
grant update (username, avatar_url) on public.profiles to authenticated;  -- never role

grant insert, update, delete on public.series, public.guide_notes to authenticated;

grant select, delete on public.note_votes to authenticated;
grant insert (note_id, user_id, vote_type), update (vote_type) on public.note_votes to authenticated;

grant insert (user_id, title, format, notes), update (status), delete
  on public.series_requests to authenticated;

grant select, insert, delete on public.series_request_votes to authenticated;
grant select on public.ai_usage_logs to authenticated;

grant usage on schema private to anon, authenticated;
revoke execute on all functions in schema private from public;
grant execute on function private.is_admin() to authenticated;

revoke execute on function public.get_vote_counts(uuid[]) from public;
grant execute on function public.get_vote_counts(uuid[]) to anon, authenticated;
revoke execute on function public.consume_ai_check() from public, anon;
grant execute on function public.consume_ai_check() to authenticated;

commit;
