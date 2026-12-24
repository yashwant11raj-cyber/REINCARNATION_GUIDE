-- Run after 01_schema.sql. Every row should say PASS.
with t(name) as (
  values ('profiles'), ('series'), ('guide_notes'), ('note_votes'),
         ('series_requests'), ('series_request_votes'), ('ai_usage_logs')
),
checks(check_name, ok) as (
  select 'table + RLS: ' || t.name, coalesce(c.relrowsecurity, false)
  from t
  left join pg_class c on c.oid = to_regclass('public.' || t.name)
  union all
  select 'new-user trigger exists',
         exists (select 1 from pg_trigger where tgname = 'on_auth_user_created')
  union all
  select 'logged-out visitors cannot write notes',
         not has_table_privilege('anon', 'public.guide_notes', 'insert')
  union all
  select 'users cannot change their own role',
         not has_column_privilege('authenticated', 'public.profiles', 'role', 'update')
  union all
  select 'users cannot reset their AI usage',
         not has_table_privilege('authenticated', 'public.ai_usage_logs', 'update')
  union all
  select 'every login has a profile',
         not exists (select 1 from auth.users u
                     where not exists (select 1 from public.profiles p where p.id = u.id))
)
select check_name, case when ok then 'PASS' else 'FAIL' end as result
from checks;
