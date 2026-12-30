-- Run ONCE in Supabase → SQL Editor, after the migrations. Change the name and username first.
-- It shows the first password one time. Log in with it and change it right away in "Minha conta".
select username, password from (select 'dono' as username) u, lateral app.new_account('owner', 'Dono da academia', u.username, null);
