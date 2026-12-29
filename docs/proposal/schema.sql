-- DRAFT schema for the student app (Supabase / Postgres). Not yet run anywhere.
-- Follows the fitnessreports conventions: profiles.role + is_staff()/is_owner() helpers, RLS on every table.
-- Goes in its own Supabase project, separate from fitnessreports (see docs/proposal/stack.md).

-- ---------------------------------------------------------------------------
-- Roles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users on delete cascade,
  role         text not null check (role in ('owner', 'teacher', 'student')),
  username     text unique,                 -- what the student types at login
  display_name text not null,               -- used in "Boa noite, {display_name}"
  client_id    bigint,                      -- optional link to fitnessreports clients (same project only)
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);
alter table public.profiles enable row level security;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('owner', 'teacher'));
$$;

create policy "read own profile"    on public.profiles for select to authenticated using (id = auth.uid());
create policy "staff read profiles" on public.profiles for select to authenticated using (public.is_staff());
-- Profiles are written only by staff RPCs (create student, reset password): no insert/update policy for students.

-- ---------------------------------------------------------------------------
-- Exercise catalog (seeded from data/catalog.json)
-- ---------------------------------------------------------------------------
create table public.exercises (
  id           text primary key,            -- old catalog id, e.g. 'BVG341I4K3'
  name         text not null,
  muscle_group text not null,               -- 'Abdominal', 'Bíceps', ... (15 groups)
  media_path   text,                        -- 'exercises/<id>.webp'; null = no image yet
  active       boolean not null default true
);
alter table public.exercises enable row level security;
create policy "everyone logged in reads exercises" on public.exercises for select to authenticated using (true);
create policy "staff manage exercises" on public.exercises for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- Plans: plan -> days (A, B, C...) -> items (exercise lines)
-- ---------------------------------------------------------------------------
create table public.workout_plans (
  id             bigint generated always as identity primary key,
  student_id     uuid references public.profiles on delete cascade, -- null for a template
  template_name  text,                               -- 'Treino Básico', 'Pernas e glúteos', ...: set only on templates
  template_note  text,                               -- "Para quem é", optional
  is_default_template boolean not null default false, -- Treino Básico: listed first, has its own button
  title          text,
  goal_sessions  int check (goal_sessions > 0),     -- the "60" in "17 / 60"
  starts_on      date,
  ends_on        date,
  is_active      boolean not null default true,      -- one active plan per student (index below)
  current_day_id bigint,                             -- "Treino Atual" (FK added after workout_days)
  created_by     uuid references public.profiles,
  created_at     timestamptz not null default now()
);
alter table public.workout_plans add constraint plan_is_student_xor_template
  check ((student_id is null) <> (template_name is null));
alter table public.workout_plans add constraint template_fields_only_on_templates
  check (template_name is not null or (template_note is null and not is_default_template));
create unique index one_template_per_name on public.workout_plans (lower(btrim(template_name))) where template_name is not null;
create unique index one_default_template on public.workout_plans (is_default_template) where is_default_template;
-- Any number of templates, shared by all staff. The UI doesn't let anyone rename or delete the default one.
-- Templates (student_id null) are invisible to students: the read policy below matches student_id = auth.uid() only,
-- and owns_plan() is false for them. Applying a template = staff RPC that deep-copies plan -> days -> items.
-- "Salvar como modelo" = the same copy in reverse, with workout_items.notes cleared (tips can be personal to the student).
create unique index one_active_plan_per_student on public.workout_plans (student_id) where is_active;

create table public.workout_days (
  id       bigint generated always as identity primary key,
  plan_id  bigint not null references public.workout_plans on delete cascade,
  position int not null,
  letter   text check (letter ~ '^[A-Z]$'),          -- null when the label is free-form
  label    text not null,                             -- 'TREINO A', 'Segunda-Sexta', ...
  unique (plan_id, position)
);
alter table public.workout_plans
  add constraint current_day_fk foreign key (current_day_id) references public.workout_days on delete set null;

create table public.workout_items (
  id          bigint generated always as identity primary key,
  day_id      bigint not null references public.workout_days on delete cascade,
  position    int not null,
  exercise_id text not null references public.exercises,
  sets        int check (sets > 0),
  reps        text,                                   -- free text: '10-12', 'MAX', '12 10 08'
  technique   text not null default 'Normal'
              check (technique in ('Normal', 'Drop Set', 'Rest-Pause', 'Cluster Set', 'Cadência Controlada')),
  rest_s      int check (rest_s >= 0),
  notes       text,                                   -- "Observações"
  unique (day_id, position)
);

alter table public.workout_plans enable row level security;
alter table public.workout_days  enable row level security;
alter table public.workout_items enable row level security;

create or replace function public.owns_plan(p_plan_id bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.workout_plans where id = p_plan_id and student_id = auth.uid());
$$;

create policy "student reads own plans" on public.workout_plans for select to authenticated
  using (student_id = auth.uid() or public.is_staff());
create policy "staff write plans" on public.workout_plans for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

create policy "read days of readable plans" on public.workout_days for select to authenticated
  using (public.is_staff() or public.owns_plan(plan_id));
create policy "staff write days" on public.workout_days for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

create policy "read items of readable days" on public.workout_items for select to authenticated
  using (public.is_staff() or exists (
    select 1 from public.workout_days d where d.id = day_id and public.owns_plan(d.plan_id)));
create policy "staff write items" on public.workout_items for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- Students may only change which day is current, through this function (not a general UPDATE policy).
create or replace function public.set_current_day(p_day_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.workout_plans p set current_day_id = p_day_id
   where p.student_id = auth.uid() and p.is_active
     and exists (select 1 from public.workout_days d where d.id = p_day_id and d.plan_id = p.id);
  if not found then raise exception 'not your plan' using errcode = '42501'; end if;
end $$;
revoke execute on function public.set_current_day(bigint) from public, anon;
grant execute on function public.set_current_day(bigint) to authenticated;

-- ---------------------------------------------------------------------------
-- Sessions (attendance, "Treinos Finalizados") and load logs
-- ---------------------------------------------------------------------------
create table public.workout_sessions (
  id          bigint generated always as identity primary key,
  student_id  uuid not null references public.profiles on delete cascade default auth.uid(),
  plan_id     bigint references public.workout_plans on delete set null,
  day_id      bigint references public.workout_days on delete set null,
  started_at  timestamptz not null default now(),
  finished_at timestamptz,
  done_items  bigint[] not null default '{}',         -- exercises fully done
  sets_done   jsonb not null default '{}'             -- {item_id: sets done}, partial ones too: drives the
                                                      -- "músculos trabalhados" body map (sets per exercises.group)
);
-- A student may finish at any time ("Terminar treino"). A session counts toward attendance if finished_at is set
-- and at least one set was done; finishing with zero sets just discards the session.
-- A paused session (finished_at null) can be resumed until the end of the day it started, in the gym's time zone.
-- After that it is closed by the same rule: finished if any set was done, discarded if none.
create index on public.workout_sessions (student_id, started_at desc);

create table public.load_logs (
  id          bigint generated always as identity primary key,
  student_id  uuid not null references public.profiles on delete cascade default auth.uid(),
  exercise_id text not null references public.exercises,
  weight_kg   numeric(6, 2) not null check (weight_kg >= 0 and weight_kg < 1000),
  logged_at   timestamptz not null default now(),
  session_id  bigint references public.workout_sessions on delete set null
);
create index on public.load_logs (student_id, exercise_id, logged_at);

alter table public.workout_sessions enable row level security;
alter table public.load_logs        enable row level security;

create policy "own sessions" on public.workout_sessions for all to authenticated
  using (student_id = auth.uid())
  with check (student_id = auth.uid() and (plan_id is null or public.owns_plan(plan_id)));
create policy "staff read sessions" on public.workout_sessions for select to authenticated using (public.is_staff());

create policy "own load logs" on public.load_logs for all to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "staff read load logs" on public.load_logs for select to authenticated using (public.is_staff());

-- ---------------------------------------------------------------------------
-- Nutrition: DROPPED (2026-12-21, Nutri tab removed). Kept commented-out for reference only.
/*
-- ---------------------------------------------------------------------------
create table public.nutrition_targets (
  student_id uuid primary key references public.profiles on delete cascade,
  kcal       int not null default 2500,
  carb_g     int, protein_g int, fat_g int
);
alter table public.nutrition_targets enable row level security;
create policy "read own targets" on public.nutrition_targets for select to authenticated
  using (student_id = auth.uid() or public.is_staff());
create policy "staff write targets" on public.nutrition_targets for all to authenticated
  using (public.is_staff()) with check (public.is_staff());
*/
