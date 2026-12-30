-- The owner forgot the password. Nobody can reset it from the app, on purpose: only someone with access to Supabase can.
-- Run in Supabase → SQL Editor. It shows a new first password one time and closes every open login of the owner.
with o as (select p.id, p.username, app.first_password() as password from public.profiles p where p.role = 'owner' limit 1),
     a as (update auth.users u set encrypted_password = extensions.crypt(o.password, extensions.gen_salt('bf', 10)), updated_at = now() from o where u.id = o.id returning u.id),
     b as (update public.profiles p set temp_password = true from a where p.id = a.id returning p.id),
     c as (delete from auth.sessions s using b where s.user_id = b.id returning s.id)
select o.username, o.password, (select count(*) from b) as changed, (select count(*) from c) as logins_closed from o;
