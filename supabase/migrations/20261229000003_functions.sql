-- Everything that changes data. Each function checks who is calling before doing anything.
-- They run with the owner's rights (security definer), so: fixed empty search_path, and every name is written in full.

create function app.deny() returns void language plpgsql set search_path = '' as $$
begin raise exception 'sem permissão' using errcode = '42501'; end $$;

-- ------------------------------------------------------------------ accounts
-- Login names become an address that can never receive mail (.invalid is reserved for that).
create function app.login_email(p_username text) returns text language sql immutable set search_path = '' as $$
  select p_username || '@treino.invalid'
$$;

-- Names and passwords change only through the functions below. Without this, anyone logged in could call
-- Supabase's own "update user" and skip the current-password check.
create function app.guard_login() returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user = 'supabase_auth_admin' and (new.encrypted_password is distinct from old.encrypted_password
     or new.email is distinct from old.email or new.phone is distinct from old.phone
     or new.email_change is distinct from old.email_change or new.phone_change is distinct from old.phone_change) then
    raise exception 'login só muda pelo app' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger guard_login before update on auth.users for each row execute function app.guard_login();
grant usage on schema app to supabase_auth_admin;
grant execute on function app.guard_login() to supabase_auth_admin;

create function app.random_below(n int) returns int language plpgsql volatile set search_path = '' as $$
declare b bytea; v bigint; top bigint := (4294967296 / n) * n;
begin
  loop -- throws away the uneven tail, so every value is equally likely
    b := extensions.gen_random_bytes(4);
    v := (get_byte(b, 0)::bigint << 24) + (get_byte(b, 1) << 16) + (get_byte(b, 2) << 8) + get_byte(b, 3);
    if v < top then return (v % n)::int; end if;
  end loop;
end $$;

-- Easy to read out loud: two words and four digits.
create function app.first_password() returns text language plpgsql volatile set search_path = '' as $$
declare words text[]; n int;
begin
  select array_agg(word order by word) into words from app.password_words;
  n := array_length(words, 1);
  return words[1 + app.random_below(n)] || words[1 + app.random_below(n)] || lpad(app.random_below(10000)::text, 4, '0');
end $$;

create function app.weak_password(p text, p_username text, p_min int) returns text language plpgsql immutable set search_path = '' as $$
begin
  if p is null or length(p) < p_min then return 'curta'; end if;
  if length(p) > 72 then return 'longa'; end if;
  if lower(p) = lower(p_username) or lower(p) = replace(lower(p_username), '.', '') or lower(p) = split_part(lower(p_username), '.', 1)
     or p ~ '^(.)\1*$' or lower(p) in ('123456', '1234567', '12345678', '123456789', '1234567890', '654321', '123123', '102030', '10203040', 'abcdef', 'abc123',
       'abcd1234', 'senha123', 'senha1234', 'qwerty', 'qwerty123', 'password', 'academia', 'academia123', 'studio123', 'studiofitness', 'fitness', 'fitness123', 'brasil', 'treino', 'treino123')
  then return 'facil'; end if;
  return null;
end $$;

create function app.new_account(p_role text, p_name text, p_username text, p_sex text, out id uuid, out password text)
language plpgsql security definer set search_path = '' as $$
begin
  if p_username is null or p_username !~ '^[a-z0-9]+(\.[a-z0-9]+)*$' or length(p_username) not between 3 and 40 then
    raise exception 'usuario_invalido' using errcode = '22023';
  end if;
  if exists (select 1 from public.profiles p where p.username = p_username) then raise exception 'usuario_existe' using errcode = '23505'; end if;
  id := gen_random_uuid();
  password := app.first_password();
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
                          created_at, updated_at, confirmation_token, recovery_token, email_change, email_change_token_new)
  values ('00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', app.login_email(p_username),
          extensions.crypt(password, extensions.gen_salt('bf', 10)), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
  insert into auth.identities (id, provider_id, user_id, identity_data, provider, created_at, updated_at)
  values (gen_random_uuid(), id::text, id, jsonb_build_object('sub', id::text, 'email', app.login_email(p_username)), 'email', now(), now());
  insert into public.profiles (id, role, username, display_name, sex) values (id, p_role, p_username, btrim(p_name), p_sex);
end $$;

create function app.write_details(p_id uuid, d jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare note text := nullif(btrim(d ->> 'health_note'), '');
begin
  if note is not null and coalesce((d ->> 'health_consent')::boolean, false) is not true then
    raise exception 'falta_autorizacao' using errcode = '22023';
  end if;
  insert into public.student_details as s (student_id, birth_date, phone, goal, health_note, health_consent_at)
  values (p_id, (d ->> 'birth_date')::date, nullif(d ->> 'phone', ''), nullif(btrim(d ->> 'goal'), ''), note, case when note is not null then now() end)
  on conflict (student_id) do update set birth_date = excluded.birth_date, phone = excluded.phone, goal = excluded.goal, health_note = excluded.health_note,
    health_consent_at = case when excluded.health_note is null then null else coalesce(s.health_consent_at, now()) end;
end $$;

create function public.create_student(d jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare a record;
begin
  if not app.is_staff() then perform app.deny(); end if;
  select * into a from app.new_account('student', d ->> 'name', d ->> 'username', d ->> 'sex');
  perform app.write_details(a.id, d);
  return jsonb_build_object('id', a.id, 'username', d ->> 'username', 'password', a.password);
end $$;

create function public.update_student(p_id uuid, d jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_staff() then perform app.deny(); end if;
  update public.profiles set display_name = btrim(d ->> 'name'), sex = d ->> 'sex' where id = p_id and role = 'student';
  if not found then raise exception 'aluno_nao_existe' using errcode = 'P0002'; end if;
  perform app.write_details(p_id, d);
end $$;

create function public.set_student_active(p_id uuid, p_active boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_staff() then perform app.deny(); end if;
  update public.profiles set active = p_active where id = p_id and role = 'student';
  if not found then raise exception 'aluno_nao_existe' using errcode = 'P0002'; end if;
end $$;

create function public.create_teacher(p_name text, p_username text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare a record;
begin
  if not app.is_owner() then perform app.deny(); end if;
  select * into a from app.new_account('teacher', p_name, p_username, null);
  return jsonb_build_object('id', a.id, 'username', p_username, 'password', a.password);
end $$;

create function public.set_teacher_active(p_id uuid, p_active boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_owner() then perform app.deny(); end if;
  update public.profiles set active = p_active where id = p_id and role = 'teacher';
  if not found then raise exception 'professor_nao_existe' using errcode = 'P0002'; end if;
  if not p_active then delete from auth.sessions where user_id = p_id; end if;
end $$;

-- Teachers reset students; only the owner resets teachers. Nobody resets the owner from the app.
create function public.reset_password(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare t public.profiles; pw text := app.first_password();
begin
  if not app.is_staff() then perform app.deny(); end if;
  select * into t from public.profiles where id = p_id;
  if t.id is null or t.role = 'owner' or (t.role = 'teacher' and not app.is_owner()) then perform app.deny(); end if;
  update auth.users set encrypted_password = extensions.crypt(pw, extensions.gen_salt('bf', 10)), updated_at = now() where id = p_id;
  update public.profiles set temp_password = true where id = p_id;
  delete from auth.sessions where user_id = p_id;
  delete from app.password_attempts where user_id = p_id;
  return jsonb_build_object('id', p_id, 'username', t.username, 'password', pw);
end $$;

-- Answers 'ok', 'errada', 'espere', 'curta', 'longa' or 'facil'. It answers instead of failing, so that a wrong guess stays counted.
create function public.change_my_password(p_current text, p_new text) returns text language plpgsql security definer set search_path = '' as $$
declare me public.profiles; weak text; ok boolean;
begin
  select * into me from public.profiles where id = auth.uid() and active and app.live_session();
  if me.id is null then perform app.deny(); end if;
  perform pg_advisory_xact_lock(hashtextextended(me.id::text, 7)); -- guesses can't race each other
  -- Only a student still on the gym's password may skip the current one.
  if not (me.role = 'student' and me.temp_password and p_current is null) then
    delete from app.password_attempts where user_id = me.id and at < now() - interval '15 minutes';
    if (select count(*) from app.password_attempts where user_id = me.id) >= 5 then return 'espere'; end if;
    select encrypted_password = extensions.crypt(coalesce(p_current, ''), encrypted_password) into ok from auth.users where id = me.id;
    if ok is not true then insert into app.password_attempts (user_id) values (me.id); return 'errada'; end if;
  end if;
  weak := app.weak_password(p_new, me.username, case when me.role = 'student' then 6 else 8 end);
  if weak is not null then return weak; end if;
  update auth.users set encrypted_password = extensions.crypt(p_new, extensions.gen_salt('bf', 10)), updated_at = now() where id = me.id;
  update public.profiles set temp_password = false where id = me.id;
  delete from app.password_attempts where user_id = me.id;
  delete from auth.sessions where user_id = me.id and id::text is distinct from (auth.jwt() ->> 'session_id'); -- other phones log in again
  return 'ok';
end $$;

create function public.set_my_figure(p_figure text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_active_student() then perform app.deny(); end if;
  update public.profiles set figure = p_figure where id = auth.uid();
end $$;

-- ------------------------------------------------------------------ gym
-- The one thing readable without a login: the gym's WhatsApp, for "Esqueci minha senha".
create function public.gym_contact() returns text language sql stable security definer set search_path = '' as $$
  select whatsapp from public.gym_settings where id = 1
$$;
create function public.set_gym_contact(p_whatsapp text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_owner() then perform app.deny(); end if;
  update public.gym_settings set whatsapp = p_whatsapp where id = 1;
end $$;

-- ------------------------------------------------------------------ plans and templates
-- p_days: [{label, name, items: [{exercise_id, sets, kind, reps_min, reps_max, seconds, rest_s, technique, tip}]}]
create function app.write_days(p_plan bigint, p_days jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare d record; i record; day_id bigint;
begin
  if jsonb_typeof(p_days) is distinct from 'array' or jsonb_array_length(p_days) not between 1 and 5 then raise exception 'dias_invalidos' using errcode = '22023'; end if;
  for d in select value as v, ordinality - 1 as pos from jsonb_array_elements(p_days) with ordinality loop
    if jsonb_typeof(d.v -> 'items') is distinct from 'array' or jsonb_array_length(d.v -> 'items') not between 1 and 60 then raise exception 'dia_vazio' using errcode = '22023'; end if;
    insert into public.workout_days (plan_id, position, label, name) values (p_plan, d.pos, d.v ->> 'label', coalesce(btrim(d.v ->> 'name'), '')) returning id into day_id;
    for i in select value as v, ordinality - 1 as pos from jsonb_array_elements(d.v -> 'items') with ordinality loop
      insert into public.workout_items (day_id, position, exercise_id, sets, kind, reps_min, reps_max, seconds, rest_s, technique, tip)
      values (day_id, i.pos, i.v ->> 'exercise_id', (i.v ->> 'sets')::int, i.v ->> 'kind',
              case when i.v ->> 'kind' = 'reps' then (i.v ->> 'reps_min')::int end, case when i.v ->> 'kind' = 'reps' then (i.v ->> 'reps_max')::int end,
              case when i.v ->> 'kind' = 'tempo' then (i.v ->> 'seconds')::int end, (i.v ->> 'rest_s')::int, i.v ->> 'technique', nullif(btrim(i.v ->> 'tip'), ''));
    end loop;
  end loop;
end $$;

-- Sent all at once. p_seen is the plan the teacher started from: if someone else sent another one meanwhile, nothing is changed.
create function public.send_plan(p_student uuid, p_days jsonb, p_seen bigint) returns bigint language plpgsql security definer set search_path = '' as $$
declare now_id bigint; new_id bigint;
begin
  if not app.is_staff() then perform app.deny(); end if;
  perform 1 from public.profiles where id = p_student and role = 'student' for update;
  if not found then raise exception 'aluno_nao_existe' using errcode = 'P0002'; end if;
  select id into now_id from public.workout_plans where student_id = p_student and active;
  if now_id is distinct from p_seen then raise exception 'ficha_mudou' using errcode = 'PT409'; end if;
  update public.workout_plans set active = false where id = now_id;
  insert into public.workout_plans (student_id, created_by) values (p_student, auth.uid()) returning id into new_id;
  perform app.write_days(new_id, p_days);
  delete from public.plan_drafts where teacher_id = auth.uid() and target = 'aluno:' || p_student;
  return new_id;
end $$;

create function public.save_template(p_id bigint, p_name text, p_note text, p_days jsonb, p_rev int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare t public.workout_plans;
begin
  if not app.is_staff() then perform app.deny(); end if;
  if p_id is null then
    insert into public.workout_plans (template_name, template_note, created_by) values (btrim(p_name), nullif(btrim(p_note), ''), auth.uid()) returning * into t;
  else
    select * into t from public.workout_plans where id = p_id and template_name is not null and active for update;
    if t.id is null then raise exception 'modelo_nao_existe' using errcode = 'P0002'; end if;
    if t.rev is distinct from p_rev then raise exception 'modelo_mudou' using errcode = 'PT409'; end if;
    update public.workout_plans set template_name = case when is_default then template_name else btrim(p_name) end, template_note = nullif(btrim(p_note), ''), rev = rev + 1
      where id = p_id returning * into t;
    delete from public.workout_days where plan_id = p_id;
  end if;
  perform app.write_days(t.id, p_days);
  delete from public.plan_drafts where teacher_id = auth.uid() and target = 'modelo:' || coalesce(p_id::text, 'novo');
  return jsonb_build_object('id', t.id, 'rev', t.rev);
end $$;

create function public.set_template_deleted(p_id bigint, p_deleted boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_staff() then perform app.deny(); end if;
  update public.workout_plans set active = not p_deleted where id = p_id and template_name is not null and not is_default;
  if not found then raise exception 'modelo_nao_existe' using errcode = 'P0002'; end if;
end $$;

-- ------------------------------------------------------------------ the student's workout
-- Can be sent again and again: it only ever adds sets, and never touches another day or another person.
create function public.save_session(p_id uuid, p_day bigint, p_started timestamptz, p_finished timestamptz, p_sets jsonb, p_weights jsonb, p_feel text)
returns void language plpgsql security definer set search_path = '' as $$
declare old public.workout_sessions; merged jsonb; total int; me uuid := auth.uid();
begin
  if not app.is_active_student() or not app.owns_day(p_day) then perform app.deny(); end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 11));
  -- a phone whose clock runs ahead still counts, as now
  if p_started > now() and p_started < now() + interval '1 day' then p_started := now(); end if;
  if p_id is null or p_started is null or p_started > now() or p_started < now() - interval '45 days' then raise exception 'data_invalida' using errcode = '22023'; end if;
  if p_finished is not null and (p_finished < p_started or p_finished > now() + interval '10 minutes') then p_finished := greatest(p_started, now()); end if;
  select * into old from public.workout_sessions where id = p_id;
  if old.id is not null and (old.student_id <> me or old.day_id <> p_day) then perform app.deny(); end if;
  if old.id is null and (select count(*) from public.workout_sessions where student_id = me and app.local_day(started_at) = app.local_day(p_started)) >= 20 then
    raise exception 'muitos_treinos' using errcode = '22023';
  end if;
  -- keep only this day's exercises, never more sets than planned, never fewer than already saved
  select coalesce(jsonb_object_agg(i.id::text, x.n), '{}'), coalesce(sum(x.n), 0) into merged, total
    from public.workout_items i
    cross join lateral (select least(i.sets, greatest(coalesce((old.sets_done ->> i.id::text)::int, 0),
      case when p_sets ->> i.id::text ~ '^\d{1,2}$' then (p_sets ->> i.id::text)::int else 0 end)) as n) x
   where i.day_id = p_day and x.n > 0;
  insert into public.workout_sessions as s (id, student_id, day_id, started_at, finished_at, sets_done, sets_total, feel)
  values (p_id, me, p_day, p_started, p_finished, merged, total, p_feel)
  on conflict (id) do update set finished_at = coalesce(s.finished_at, excluded.finished_at), sets_done = excluded.sets_done, sets_total = excluded.sets_total, feel = coalesce(excluded.feel, s.feel);
  insert into public.load_logs (session_id, student_id, exercise_id, weight_kg, logged_at)
  select distinct on (i.exercise_id) p_id, me, i.exercise_id, (p_weights ->> i.exercise_id)::numeric, p_started
    from public.workout_items i where i.day_id = p_day and p_weights ->> i.exercise_id ~ '^\d{1,3}(\.\d)?$'
  on conflict (session_id, exercise_id) do update set weight_kg = excluded.weight_kg;
end $$;

-- Everything the student app needs, in one trip. Runs with the caller's own rights: the access rules decide what comes back.
create function public.my_app() returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'today', app.today(),
    'me', (select jsonb_build_object('id', id, 'role', role, 'name', display_name, 'username', username, 'figure', coalesce(figure, sex), 'active', active, 'temp_password', temp_password)
             from public.profiles where id = auth.uid()),
    'whatsapp', public.gym_contact(),
    'plan', (select jsonb_build_object('id', p.id, 'sent_at', p.created_at, 'days', (
        select jsonb_agg(jsonb_build_object('id', d.id, 'label', d.label, 'name', d.name, 'items', (
          select jsonb_agg(jsonb_build_object('id', i.id, 'exercise_id', i.exercise_id, 'exercise', e.name, 'group', e.muscle_group, 'media', e.has_media, 'uses_weight', e.uses_weight,
                   'sets', i.sets, 'kind', i.kind, 'reps_min', i.reps_min, 'reps_max', i.reps_max, 'seconds', i.seconds, 'rest_s', i.rest_s, 'technique', i.technique, 'tip', i.tip) order by i.position)
            from public.workout_items i join public.exercises e on e.id = i.exercise_id where i.day_id = d.id)) order by d.position)
          from public.workout_days d where d.plan_id = p.id))
      from public.workout_plans p where p.student_id = auth.uid() and p.active),
    'sessions', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'day', f.day, 'day_id', f.day_id, 'label', f.label, 'plan_id', f.plan_id) order by f.started_at)
      from public.finished_sessions f where f.student_id = auth.uid() and f.day > app.today() - 400), '[]'),
    'open', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'day_id', s.day_id, 'started_at', s.started_at, 'sets', s.sets_done,
        'weights', (select coalesce(jsonb_object_agg(l.exercise_id, l.weight_kg), '{}') from public.load_logs l where l.session_id = s.id)) order by s.started_at)
      from public.workout_sessions s where s.student_id = auth.uid() and s.finished_at is null and app.local_day(s.started_at) = app.today()), '[]'),
    'weights', coalesce((select jsonb_object_agg(x.exercise_id, x.h) from (
        select exercise_id, jsonb_agg(jsonb_build_object('day', day, 'kg', kg) order by day) as h from (
          select l.exercise_id, app.local_day(l.logged_at) as day, max(l.weight_kg) as kg, row_number() over (partition by l.exercise_id order by app.local_day(l.logged_at) desc) as n
            from public.load_logs l where l.student_id = auth.uid() group by 1, 2) y where n <= 6 group by exercise_id) x), '{}'))
$$;

-- ------------------------------------------------------------------ privacy (LGPD): copy or erase one student
create function public.export_student(p_id uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not app.is_owner() then perform app.deny(); end if;
  return (select jsonb_build_object('cadastro', to_jsonb(p), 'dados', (select to_jsonb(d) from public.student_details d where d.student_id = p.id),
    'treinos', (select jsonb_agg(to_jsonb(s) order by s.started_at) from public.workout_sessions s where s.student_id = p.id),
    'pesos', (select jsonb_agg(to_jsonb(l) order by l.logged_at) from public.load_logs l where l.student_id = p.id),
    'fichas', (select jsonb_agg(to_jsonb(w) || jsonb_build_object('dias', (select jsonb_agg(to_jsonb(d) || jsonb_build_object('exercicios',
        (select jsonb_agg(to_jsonb(i) order by i.position) from public.workout_items i where i.day_id = d.id)) order by d.position) from public.workout_days d where d.plan_id = w.id)) order by w.id)
      from public.workout_plans w where w.student_id = p.id))
    from public.profiles p where p.id = p_id and p.role = 'student');
end $$;
create function public.erase_student(p_id uuid, p_username text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_owner() then perform app.deny(); end if;
  -- the username typed again, so a wrong tap can't erase anyone; and only someone already deactivated
  if not exists (select 1 from public.profiles where id = p_id and role = 'student' and username = p_username and not active) then raise exception 'confirme_o_usuario' using errcode = '22023'; end if;
  delete from public.plan_drafts where target = 'aluno:' || p_id;
  delete from auth.users where id = p_id;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema app from public, anon, authenticated;
grant execute on function app.live_session(), app.is_staff(), app.is_owner(), app.is_active_student(), app.owns_plan(bigint), app.owns_day(bigint), app.today(), app.local_day(timestamptz) to authenticated;
grant execute on function app.guard_login() to supabase_auth_admin;
grant execute on function public.gym_contact() to anon, authenticated;
grant execute on function public.create_student(jsonb), public.update_student(uuid, jsonb), public.set_student_active(uuid, boolean), public.create_teacher(text, text),
  public.set_teacher_active(uuid, boolean), public.reset_password(uuid), public.change_my_password(text, text), public.set_my_figure(text), public.set_gym_contact(text),
  public.send_plan(uuid, jsonb, bigint), public.save_template(bigint, text, text, jsonb, int), public.set_template_deleted(bigint, boolean),
  public.save_session(uuid, bigint, timestamptz, timestamptz, jsonb, jsonb, text), public.my_app(), public.export_student(uuid), public.erase_student(uuid, text) to authenticated;
