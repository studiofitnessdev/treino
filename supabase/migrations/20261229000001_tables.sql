-- Studio Fitness: tables. Rule of the house: closed by default, opened one grant at a time.
-- Students never write to a table directly. Everything they can change goes through a function in 0003.

create extension if not exists pgcrypto with schema extensions;

alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges revoke execute on functions from public, anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

create schema app; -- helpers, not reachable from the internet
grant usage on schema app to authenticated, anon;

create table public.profiles (
  id            uuid primary key references auth.users on delete cascade,
  role          text not null check (role in ('owner', 'teacher', 'student')),
  username      text not null unique check (username ~ '^[a-z0-9]+(\.[a-z0-9]+)*$' and length(username) between 3 and 40),
  display_name  text not null check (length(btrim(display_name)) between 2 and 60),
  sex           text check (sex in ('mulher', 'homem')),
  figure        text check (figure in ('mulher', 'homem')), -- the student's own choice in Ajustes; null follows sex
  active        boolean not null default true,
  temp_password boolean not null default true,              -- still using the password the gym created
  created_at    timestamptz not null default now(),
  check (role <> 'student' or sex is not null)
);

-- Only staff read this. Kept apart from profiles because students can read their own profile row.
create table public.student_details (
  student_id        uuid primary key references public.profiles on delete cascade,
  birth_date        date check (birth_date > '1900-01-01'),
  phone             text check (phone ~ '^\d{10,11}$'),
  goal              text check (length(goal) <= 60),
  health_note       text check (length(health_note) between 1 and 300),
  health_consent_at timestamptz,
  check (health_note is null or health_consent_at is not null)
);

create table public.gym_settings (
  id       int primary key default 1 check (id = 1),
  whatsapp text check (whatsapp ~ '^\d{10,11}$')
);
insert into public.gym_settings (id) values (1);

create table public.exercises (
  id           text primary key check (id ~ '^[A-Z0-9]{4,20}$'),
  name         text not null check (length(btrim(name)) between 2 and 90),
  muscle_group text not null check (muscle_group in ('Abdominal', 'Abdutores e Adutores', 'Alongamento',
                 'Antebraço', 'Bíceps', 'Cardio', 'Corpo Inteiro', 'Costas', 'Glúteos', 'Ombro', 'Panturilha', 'Peito',
                 'Posteriores', 'Quadríceps', 'Tríceps')),
  has_media    boolean not null default false,
  uses_weight  boolean not null default true,
  active       boolean not null default true
);

-- A plan sent to a student is never edited: sending again archives it and adds a new one.
-- student_id null = a template, shared by all staff and invisible to students.
create table public.workout_plans (
  id            bigint generated always as identity primary key,
  student_id    uuid references public.profiles on delete cascade,
  template_name text check (length(btrim(template_name)) between 1 and 60),
  template_note text check (length(template_note) <= 120),
  is_default    boolean not null default false, -- Treino Básico
  active        boolean not null default true,  -- the current plan; or, for a template, not deleted
  rev           int not null default 1,
  created_by    uuid references public.profiles on delete set null,
  created_at    timestamptz not null default now(),
  check ((student_id is null) <> (template_name is null)),
  check (template_name is not null or (template_note is null and not is_default)),
  check (not is_default or active)
);
create unique index one_active_plan_per_student on public.workout_plans (student_id) where active and student_id is not null;
create unique index one_template_per_name on public.workout_plans (lower(btrim(template_name))) where template_name is not null and active;
create unique index one_default_template on public.workout_plans (is_default) where is_default;

create table public.workout_days (
  id       bigint generated always as identity primary key,
  plan_id  bigint not null references public.workout_plans on delete cascade,
  position int not null check (position between 0 and 9),
  label    text not null check (length(btrim(label)) between 1 and 40), -- 'A', or an old free-form name
  name     text not null default '' check (length(name) <= 40),         -- 'Pernas'
  unique (plan_id, position)
);

create table public.workout_items (
  id          bigint generated always as identity primary key,
  day_id      bigint not null references public.workout_days on delete cascade,
  position    int not null check (position between 0 and 59),
  exercise_id text not null references public.exercises,
  sets        int not null check (sets between 1 and 20),
  kind        text not null check (kind in ('reps', 'falha', 'tempo')),
  reps_min    int check (reps_min between 1 and 200),
  reps_max    int check (reps_max between 1 and 200),
  seconds     int check (seconds between 5 and 7200),
  rest_s      int not null default 60 check (rest_s between 0 and 900),
  technique   text not null default 'Normal'
              check (technique in ('Normal', 'Drop Set', 'Rest-Pause', 'Cluster Set', 'Cadência Controlada')),
  tip         text check (length(tip) between 1 and 300),
  unique (day_id, position),
  check ((kind = 'reps') = (reps_min is not null and reps_max is not null)),
  check (kind = 'reps' or (reps_min is null and reps_max is null)),
  check (reps_max >= reps_min),
  check ((kind = 'tempo') = (seconds is not null))
);

-- Work a teacher hasn't sent yet. Private to that teacher.
create table public.plan_drafts (
  teacher_id uuid not null default auth.uid() references public.profiles on delete cascade,
  target     text not null check (length(target) <= 60), -- 'aluno:<uuid>', 'modelo:<id>' or 'modelo:novo'
  body       jsonb not null check (pg_column_size(body) < 200000),
  updated_at timestamptz not null default now(),
  primary key (teacher_id, target)
);

-- The id is made on the phone, so a workout sent twice after a bad signal is still one workout.
create table public.workout_sessions (
  id          uuid primary key,
  student_id  uuid not null references public.profiles on delete cascade,
  day_id      bigint not null references public.workout_days on delete cascade,
  started_at  timestamptz not null,
  finished_at timestamptz,
  sets_done   jsonb not null default '{}',  -- {"<item id>": sets done}
  sets_total  int not null default 0,
  feel        text check (feel in ('Leve', 'Bom', 'Pesado')),
  check (finished_at is null or finished_at >= started_at)
);
create index on public.workout_sessions (student_id, started_at desc);

create table public.load_logs (
  session_id  uuid not null references public.workout_sessions on delete cascade,
  student_id  uuid not null references public.profiles on delete cascade,
  exercise_id text not null references public.exercises,
  weight_kg   numeric(5, 1) not null check (weight_kg between 0 and 999),
  logged_at   timestamptz not null,
  primary key (session_id, exercise_id)
);
create index on public.load_logs (student_id, exercise_id, logged_at);

create table app.password_attempts (user_id uuid not null, at timestamptz not null default now());
create index on app.password_attempts (user_id, at);
create table app.password_words (word text primary key);
insert into app.password_words select unnest(string_to_array(
  'casa lua sol mar rio flor pato gato bola vaso mesa copo doce fruta pera uva lima coco manga milho trigo arroz feijao queijo leite cafe suco agua gelo vela livro papel lapis caneta tinta carta selo mapa barco trem carro moto ponte torre praia areia onda peixe concha pedra monte vale campo folha galho raiz semente rosa cravo lirio tulipa abelha formiga grilo sapo coelho cavalo ovelha cabra pombo coruja tucano arara panda tigre zebra girafa violao piano flauta tambor dança festa balao pipa pião ninho janela porta telhado jardim quintal varanda rede manta touca luva bota meia', ' '))
  on conflict do nothing;
delete from app.password_words where word !~ '^[a-z]+$';
