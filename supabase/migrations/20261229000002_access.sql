-- Who can read what. An account alone gives nothing: every rule also checks that the person is still active and that
-- this very login still exists, because a login token by itself keeps working for up to an hour after it is ended.

-- False as soon as the person logs out, gets a new password from the gym, or changes it on another device.
create function app.live_session() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.sessions s where s.user_id = (select auth.uid()) and s.id::text = (select auth.jwt() ->> 'session_id'))
$$;

create function app.is_staff() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and active and app.live_session() and role in ('owner', 'teacher'))
$$;
create function app.is_owner() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and active and app.live_session() and role = 'owner')
$$;
create function app.is_active_student() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and active and app.live_session() and role = 'student')
$$;
-- The current plan, and older ones the student trained with (needed to show past workouts).
create function app.owns_plan(p_plan bigint) returns boolean language sql stable security definer set search_path = '' as $$
  select app.is_active_student() and exists (select 1 from public.workout_plans p where p.id = p_plan and p.student_id = (select auth.uid()))
$$;
create function app.owns_day(p_day bigint) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.workout_days d where d.id = p_day and app.owns_plan(d.plan_id))
$$;
create function app.today() returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'America/Sao_Paulo')::date
$$;
create function app.local_day(p timestamptz) returns date language sql immutable set search_path = '' as $$
  select (p at time zone 'America/Sao_Paulo')::date
$$;
grant execute on function app.live_session(), app.is_staff(), app.is_owner(), app.is_active_student(), app.owns_plan(bigint), app.owns_day(bigint),
  app.today(), app.local_day(timestamptz) to authenticated;

alter table public.profiles         enable row level security;
alter table public.student_details  enable row level security;
alter table public.gym_settings     enable row level security;
alter table public.exercises        enable row level security;
alter table public.workout_plans    enable row level security;
alter table public.workout_days     enable row level security;
alter table public.workout_items    enable row level security;
alter table public.plan_drafts      enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.load_logs        enable row level security;
alter table app.password_attempts   enable row level security;
alter table app.password_words      enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all tables in schema app from anon, authenticated;
grant select on public.profiles, public.student_details, public.gym_settings, public.exercises, public.workout_plans,
  public.workout_days, public.workout_items, public.workout_sessions, public.load_logs to authenticated;
grant insert (id, name, muscle_group, has_media, uses_weight, active), update (name, muscle_group, uses_weight, active) on public.exercises to authenticated;
grant select, insert, update, delete on public.plan_drafts to authenticated;

-- An inactive student still reads this one row: it is how the app knows to show "Seu acesso está pausado".
create policy own_profile on public.profiles for select to authenticated using (id = (select auth.uid()) and (select app.live_session()));
create policy staff_read_students on public.profiles for select to authenticated using (role = 'student' and (select app.is_staff()));
create policy owner_reads_team on public.profiles for select to authenticated using ((select app.is_owner()));

create policy staff_read on public.student_details for select to authenticated using ((select app.is_staff()));
create policy staff_read on public.gym_settings for select to authenticated using ((select app.is_staff()));

create policy active_people_read on public.exercises for select to authenticated using ((select app.is_staff()) or (select app.is_active_student()));
create policy staff_add on public.exercises for insert to authenticated with check ((select app.is_staff()));
create policy staff_change on public.exercises for update to authenticated using ((select app.is_staff())) with check ((select app.is_staff()));

create policy staff_read on public.workout_plans for select to authenticated using ((select app.is_staff()));
create policy own_plans on public.workout_plans for select to authenticated using (student_id = (select auth.uid()) and (select app.is_active_student()));
create policy staff_read on public.workout_days for select to authenticated using ((select app.is_staff()));
create policy own_plans on public.workout_days for select to authenticated using (app.owns_plan(plan_id));
create policy staff_read on public.workout_items for select to authenticated using ((select app.is_staff()));
create policy own_plans on public.workout_items for select to authenticated using (app.owns_day(day_id));

create policy own_drafts on public.plan_drafts for all to authenticated
  using (teacher_id = (select auth.uid()) and (select app.is_staff())) with check (teacher_id = (select auth.uid()) and (select app.is_staff()));

create policy staff_read on public.workout_sessions for select to authenticated using ((select app.is_staff()));
create policy own_sessions on public.workout_sessions for select to authenticated using (student_id = (select auth.uid()) and (select app.is_active_student()));
create policy staff_read on public.load_logs for select to authenticated using ((select app.is_staff()));
create policy own_loads on public.load_logs for select to authenticated using (student_id = (select auth.uid()) and (select app.is_active_student()));

-- Workouts that count. One left half done counts from the next day on, even if the student never opens the app again.
create view public.finished_sessions with (security_invoker = on) as
  select s.id, s.student_id, s.day_id, s.started_at, app.local_day(s.started_at) as day, s.sets_done, s.sets_total, s.feel,
         d.label, d.name, d.position, d.plan_id, (select count(*) from public.workout_items i where i.day_id = s.day_id)::int as items_total
    from public.workout_sessions s join public.workout_days d on d.id = s.day_id
   where s.sets_total > 0 and (s.finished_at is not null or app.local_day(s.started_at) < app.today());
revoke all on public.finished_sessions from anon, authenticated;
grant select on public.finished_sessions to authenticated;
