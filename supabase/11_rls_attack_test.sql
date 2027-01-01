-- Phase 8: attacks your own database as a logged-out visitor and as a normal user.
-- Run in the SQL Editor after 10_phase8_security.sql and 12_close_public_notes.sql. Every row should say PASS.
-- Test rows are created and then rolled back, so your data does not change.

create or replace function pg_temp.attack_test()
returns table (check_name text, result text)
language plpgsql as $$
declare
  uid  uuid := gen_random_uuid();
  sid  uuid := gen_random_uuid();
  pub  uuid := gen_random_uuid();
  dra  uuid := gen_random_uuid();
  req  uuid := gen_random_uuid();
  names text[] := '{}';
  marks text[] := '{}';
  t record;
  n bigint;
  mark text;
begin
  begin  -- everything inside this block is undone at the end
    insert into auth.users (id) values (uid);  -- the trigger makes a normal-user profile
    insert into public.series (id, title, slug, format_list, danger_rank)
      values (sid, 'Attack test', 'attack-test-' || substr(sid::text, 1, 8), '{Manga}', 'F');
    insert into public.guide_notes (id, series_id, source_format, title, category, risk_level, min_chapter, status)
      values (pub, sid, 'Manga', 'Open card', 'Magic Mechanics', 'Safe', 1, 'published'),
             (dra, sid, 'Manga', 'Hidden draft', 'Magic Mechanics', 'Safe', 1, 'draft');
    insert into public.series_requests (id, user_id, title, format) values (req, uid, 'Attack test', 'Bug');

    for t in
      select * from (values
        -- label, role, expect ('blocked', 'works' or 'limit'), statement
        ('Visitor cannot add a note', 'anon', 'blocked',
          format('insert into public.guide_notes (series_id, source_format, title, category, risk_level, min_chapter, status) values (%L, ''Manga'', ''x'', ''Magic Mechanics'', ''Safe'', 1, ''published'')', sid)),
        ('Visitor cannot publish a draft', 'anon', 'blocked',
          format('update public.guide_notes set status = ''published'' where id = %L', dra)),
        ('Visitor cannot read drafts', 'anon', 'blocked',
          format('select id from public.guide_notes where id = %L', dra)),
        ('Visitor cannot change a request status', 'anon', 'blocked',
          format('update public.series_requests set status = ''Done'' where id = %L', req)),
        ('Visitor cannot see who posted a request', 'anon', 'blocked',
          'select user_id from public.series_requests'),
        ('Visitor cannot read profiles', 'anon', 'blocked', 'select id from public.profiles'),
        ('User cannot add a note', 'authenticated', 'blocked',
          format('insert into public.guide_notes (series_id, source_format, title, category, risk_level, min_chapter, status) values (%L, ''Manga'', ''x'', ''Magic Mechanics'', ''Safe'', 1, ''published'')', sid)),
        ('User cannot publish a draft', 'authenticated', 'blocked',
          format('update public.guide_notes set status = ''published'' where id = %L', dra)),
        ('User cannot read drafts', 'authenticated', 'blocked',
          format('select id from public.guide_notes where id = %L', dra)),
        ('User cannot delete a note', 'authenticated', 'blocked',
          format('delete from public.guide_notes where id = %L', pub)),
        ('User cannot edit a series', 'authenticated', 'blocked',
          format('update public.series set title = ''x'' where id = %L', sid)),
        ('User cannot change a request status', 'authenticated', 'blocked',
          format('update public.series_requests set status = ''Done'' where id = %L', req)),
        ('User cannot set upvotes on a new request', 'authenticated', 'blocked',
          'insert into public.series_requests (title, format, upvotes) values (''xx'', ''Bug'', 999)'),
        ('User cannot make themself admin', 'authenticated', 'blocked',
          format('update public.profiles set role = ''admin'' where id = %L', uid)),
        ('User cannot reset the simulator limit', 'authenticated', 'blocked',
          'delete from public.ai_usage_logs'),
        ('User cannot vote as someone else', 'authenticated', 'blocked',
          format('insert into public.note_votes (note_id, user_id, vote_type) values (%L, gen_random_uuid(), ''gamble'')', pub)),
        ('User cannot vote on a draft', 'authenticated', 'blocked',
          format('insert into public.note_votes (note_id, vote_type) values (%L, ''gamble'')', dra)),
        ('Visitor cannot read published notes directly', 'anon', 'blocked',
          format('select id from public.guide_notes where id = %L', pub)),
        ('User cannot read published notes directly', 'authenticated', 'blocked',
          format('select id from public.guide_notes where id = %L', pub)),
        ('Visitor cannot read checklists directly', 'anon', 'blocked',
          'select year_one_two_checklist from public.series'),
        ('User cannot read checklists directly', 'authenticated', 'blocked',
          'select year_one_two_checklist from public.series'),
        ('Control: visitor can read the series list', 'anon', 'works',
          format('select id, title from public.series where id = %L', sid)),
        ('Control: server can read a published note', 'service_role', 'works',
          format('select id from public.guide_notes where id = %L', pub)),
        ('Control: user can vote on a published note', 'authenticated', 'works',
          format('insert into public.note_votes (note_id, vote_type) values (%L, ''gamble'')', pub)),
        ('Control: user can post a request', 'authenticated', 'works',
          'insert into public.series_requests (title, format) values (''xx'', ''Bug'')'),
        ('User is stopped after 5 requests a day', 'authenticated', 'limit',
          'insert into public.series_requests (title, format) select ''xx'', ''Bug'' from generate_series(1, 5)')
      ) as a(label, who, expect, statement)
    loop
      begin
        perform set_config('request.jwt.claims',
          case when t.who = 'anon' then '{"role":"anon"}'
               else json_build_object('sub', uid, 'role', 'authenticated')::text end, true);
        perform set_config('request.jwt.claim.sub', case when t.who = 'anon' then '' else uid::text end, true);
        perform set_config('role', t.who, true);
        execute t.statement;
        get diagnostics n = row_count;
        raise exception 'undo_attack';
      exception
        when insufficient_privilege then
          mark := case when t.expect = 'blocked' then 'PASS' else 'FAIL' end;
        when others then
          if sqlerrm = 'undo_attack' then
            mark := case when (t.expect = 'blocked' and n = 0) or (t.expect = 'works' and n > 0)
                         then 'PASS' else 'FAIL' end;
          elsif sqlerrm = 'request_limit' and t.expect = 'limit' then
            mark := 'PASS';
          else
            mark := 'FAIL: ' || sqlerrm;
          end if;
      end;
      names := names || t.label;
      marks := marks || mark;
    end loop;

    raise exception 'undo_all';
  exception when others then
    if sqlerrm <> 'undo_all' then raise; end if;
  end;

  -- Roadmap 8.4: no pictures or other files stored in Supabase
  names := names || 'No files in Supabase Storage'::text;
  marks := marks || case when exists (select 1 from storage.objects) then 'FAIL' else 'PASS' end;

  return query select * from unnest(names, marks);
end;
$$;

select * from pg_temp.attack_test();
