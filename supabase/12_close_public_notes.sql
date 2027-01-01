-- Notes and checklists can no longer be read straight from the database with the public key.
-- The website serves them, cut to the reader's chapter. Run AFTER the new code and
-- SUPABASE_SECRET_KEY are in place. Safe to run again.
begin;

-- Voting must still check that a note is published, without letting the voter read notes
create or replace function private.is_published(note uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.guide_notes where id = note and status = 'published');
$$;
revoke execute on function private.is_published(uuid) from public;
grant execute on function private.is_published(uuid) to authenticated;

drop policy if exists "add own vote" on public.note_votes;
create policy "add own vote" on public.note_votes
  for insert to authenticated
  with check (user_id = (select auth.uid()) and private.is_published(note_id));

-- Only admins can read notes through the public API (for the review queue)
drop policy if exists "anyone reads published notes" on public.guide_notes;
revoke select on public.guide_notes from anon;

-- Everyone can still list series, but not their checklists
revoke select on public.series from anon, authenticated;
grant select (id, title, slug, format_list, danger_rank, emblem_type, official_links, created_at)
  on public.series to anon, authenticated;

commit;
