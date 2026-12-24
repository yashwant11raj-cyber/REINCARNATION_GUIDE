-- Replace the email below with the one you signed in with, then run.
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'YOUR_EMAIL_HERE');

-- Should show exactly one row: your email, role = admin
select u.email, p.username, p.role
from public.profiles p
join auth.users u on u.id = p.id
where p.role = 'admin';
