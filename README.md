# Studio Fitness — app do aluno (rebuild)

The gym's student app is being rebuilt, together with a new panel for teachers.

**Now (2026-12-30):** both apps work on a local database with invented people. Nothing is online yet. What's missing is on the [board](tasks/README.md).

## Run it here
Needs Node 24+ and Docker.

```sh
npm install --ignore-scripts && npm run prepare   # also turns on the check that refuses private data
npm run db                                        # local database, prints its address and keys
cp .env.example .env.local                        # paste the address and the PUBLISHABLE key
npm run dev                                       # students: localhost:5173/treino/   teachers: /treino/professor/
```

| Test | What it does |
|---|---|
| `npm test` | Rep totals, dates, ages, usernames |
| `npm run test:db` | Tries to break the access rules as seven kinds of person. **Erases the local data** |
| `npm run test:telas` | Walks both apps in a browser. **Erases the local data** |
| `npm run test:live` | Looks at the real project from outside, changing nothing |
| `npm run check` | Looks for private data and keys in everything ever committed |

## Decisions (2026-12-21)
- **Prototype canvas:** <https://claude.ai/artifact/M8nQzLAyM3RBKMRY4tM34T> (private to the owner).
- **The Nutri tab is dropped.** The app has three tabs: Hoje, Meus treinos, Frequência.
- **Many students are older people.** Big type, big buttons, one step at a time, plain words.
- **Backend: Supabase, in a NEW project** separate from `fitnessreports`, to keep that project's free quota low.
- **Nothing in the app may grant data access by itself.** Only the publishable key ships, and every table is RLS-locked.

## Decisions (2026-12-22): student app
- **Finish any time.**
  - "Terminar treino" is always available: at the top of the exercise screen and under the rest timer. It asks before ending.
  - What was done is saved and counts toward the month; with zero sets marked, the workout doesn't count.
  - "Sair" was renamed "Pausar", so pausing and finishing are no longer confused.
- **Worked-muscles body map on the finish screen.**
  - A front-and-back figure colours each muscle by the sets done in it this session: more sets, darker red (1–2, 3–4, 5–6, 7+).
  - It uses the primary muscle only, like the teacher panel's totals, and a list of sets per muscle sits under it.
- **Playful finish, plain buttons.**
  - The figure has a face that reacts to effort: a calm smile, or a big sweaty grin once any muscle reaches 5 sets. The legend goes from "Pouco" to "Muito 🔥".
  - Muscles light up one by one, lightest first. A short confetti burst plays, smaller for a partial workout, which is still praised. The figure "says" the day's highlight (e.g. "Hoje as costas esquentaram!"), and that speech bubble is the card's heading.
  - The confirmation sheet shows a waving mini figure and one dot per exercise (done, started, not started). The copy is gentle, and zero sets is never scolded.
  - Button labels stay literal ("Sim, terminar o treino" / "Continuar treinando"). Every animation runs once, lasts at most about 1.5 s, and never loops. With "Reduzir movimento" on, everything is static and the confetti is hidden.
- **Smaller buttons, no wrapped labels (2026-12-23, owner feedback: a 3-line button "é horrível").**
  - Heights: main action 60 px, secondary 52 px, header and small actions 48 px, weight steppers 60 px, bottom menu 64 px. Text stays ≥ 17 px.
  - No button label may wrap. "Terminei todas as séries" has its own full-width row above the main button.
  - "Trocar exercício" became a "Trocar" button next to the exercise name, since it's about that exercise. The freed room went back to the exercise image (200 px).
- **Less text, same type sizes.** Room comes from cutting repeated words, never from shrinking type (min 17 px).
  - Exercise: prose became big numbers under short labels ("Repetições 10 a 12 · Descanso 1 min"). Sets show as dots in that row, not as a separate footer row. The tip uses a lightbulb icon with no heading. The weight card is a single row, and "Antes: X kg" appears only after a change. The image is 160 px. At normal text size the weight and the main button fit without scrolling.
  - Rest: the "vibra" sentence and "minutos" are gone. "A seguir" is one card with the next exercise's picture.
  - Finish: no big check circle (the figure celebrates), no caption repeating the legend, no "Próximo treino" card or plan bar (both are on Hoje). The subtitle is "Treino A · 4 de 6 exercícios".
  - Hoje: no "Seu treino de hoje" label. The subtitle includes the minutes. The month line is one row that opens Frequência.

## Decisions (2026-12-22): teacher panel
- **Teacher panel prototype:** <https://claude.ai/artifact/6qkoarARPwVqWWkzHT6c9V> (private to the owner). Laid out for a computer or a landscape tablet, in three steps: Alunos, Ficha (A/B/C tabs), Adicionar exercício.
- **"Total de repetições" per muscle group** is the key figure, shown live while the teacher builds the plan:
  - Sets × reps per exercise, summed by the catalog `group` (primary muscle only, one group per exercise).
  - Headline: the whole plan, with one line per day under it.
  - A rep range stays a range ("3 × 10 a 12" = "30 a 36"); nothing is rounded.
  - Not counted, and listed as such: to-failure sets, timed sets, and the non-muscle categories Cardio, Alongamento and Corpo Inteiro. Every muscle group counts, Antebraço included.
- **Treino Básico template** (the user called it very important): the owner will send a simple workout for new students.
  - It lives under "Modelos de treino" in the teacher panel and is edited with the same editor as a plan.
  - For a student with no plan, the first button is "Usar o Treino Básico". It copies the template; the teacher adjusts and saves.
  - Since 2026-12-28 it is one of many templates (see below).
  - Copies are independent: editing the template doesn't change plans already sent.
  - The prototype holds placeholder exercises. **Waiting on the owner's real workout.**
  - Schema draft: a template is a `workout_plans` row with `student_id` null and `template_name` set. Treino Básico is the one with `is_default_template`.
- **Reps become structured data** in the new app: sets, kind (reps / to failure / time), min, max, seconds, rest, technique and tip. The new app has no free-text `detalhe`. Imported free text has to be mapped to this shape (see `docs/migration-gaps.md`).

## Decisions (2026-12-28): many workout templates
- **Teachers can save as many templates as they want**, not just Treino Básico. Templates are shared by all teachers.
- **Three ways to make one:** "+ Novo modelo", "Duplicar" an existing one, or "Salvar como modelo" at the end of a student's plan. Saving from a plan leaves out the student's name and the tips written for them.
- Each template has a unique name and an optional "Para quem é" line. Teachers can edit or delete any of them, with undo after deleting.
- **Treino Básico stays first**, can't be renamed or deleted, and keeps its own "Usar o Treino Básico" button. "Escolher outro modelo" next to it lists the rest.
- A template can only start an empty plan. The start options no longer show on an empty day of a plan that already has exercises, where they would have replaced the whole plan.
- The other three templates in the prototype are made-up examples.

## Decisions (2026-12-28): UX pass on both apps
Where this differs from an older entry, this one wins.
- **Teacher: tips are confirmed.** "Confirmar dica" (or Enter) turns the tip into a yellow strip with "Editar dica". A tip typed but not confirmed is kept, never dropped.
- **Teacher: one line per exercise.** Tapping it opens the controls, one exercise at a time. "Repetir" adds the same exercise again (9 of the 439 exported days do that); in the catalog, a second tap removes it.
- **Teacher: nothing is lost on leaving.** Unsent changes stay as a draft and the list shows "Falta enviar" / "Falta salvar". One button shows the state: "Salvar e enviar" or "✓ Ficha enviada".
- **Teacher: starting an empty plan.** "Copiar outro treino" replaces "Escolher outro modelo" and "Copiar a ficha de outro aluno". Copying a student's plan leaves out their tips.
- **Teacher: templates are a plain list.** Duplicate and delete are inside the template. Totals list only the groups in use, with the unused ones on one line.
- **Student: a half-done workout is kept** when another one is started, and its button says "Continuar". It stays saved until the end of the day. After that it closes by itself: the sets done are saved and count toward the month, as with "Terminar treino", and the next time starts fresh.
- **Student: the main button stays in the same place** on the exercise and rest screens, and an accidental double tap is ignored. Holding − or + changes the weight fast.
- **Student: no undo for a set marked by mistake** (owner's call). The double-tap guard is enough.
- **Student: only what applies is shown.** No weight on exercises without load, no "Terminei todas as séries" on the last set, no "Trocar" on the last exercise, no rest when the plan has none.
- **Student: "Fazer outro treino" opens Meus treinos.** The month arrows in Frequência work, and "Sair da conta" needs a second tap.
- **Motion:** screens take at most 0.3 s, and between exercises only the content moves. The finish celebration is unchanged.

## Decisions (2026-12-28): hosting
- **GitHub Pages on the `studiofitnessdev` account**, like fitness reports. No domain.
- **This repo is the one that gets published**, as `treino`: students at `studiofitnessdev.github.io/treino/`, teachers at `/treino/professor/`.
- **Cloudflare's free tier only where needed** (see cards L-06 and L-08).
- **The gym may use the exercise animations** (confirmed by the owner), so they can be public files.

## Decisions (2026-12-29): the screens that were missing
- **Student: "Ajustes"** at the top of Hoje has letter size, colours, password and "Sair da conta", which left Frequência.
- **Student: own password.** The first login offers to create one, and "Agora não" skips it. A yellow banner stays on Hoje until the gym's password is changed. Changing it later, in Ajustes, asks for the current password.
- **Student: the finish figure** is a man or a woman. It follows the sex the teacher marks when adding the student, and the student can change it in Ajustes.
- **Student without a plan** sees "Seu treino está quase pronto" and a button to talk to the teacher.
- **Teacher: a student has three parts:** Ficha, Progresso and Dados. Any teacher can add a student.
- **Teacher: a new password shows once**, with a button to send it by WhatsApp.
- **No workout goal.** "18 de 60 treinos" is gone from both apps, to start simple.
- **Teacher: "Exercícios"** edits the catalog. Hiding an exercise keeps it in the plans that use it.
- **When a membership ends,** a teacher deactivates the student by hand. The login is then blocked with a kind message and a WhatsApp button. Nothing is deleted.
- **Owner only: "Academia"** has the teachers and the gym's WhatsApp number, the same one for questions and passwords.

## Decisions (2026-12-30): building it
Taken by Claude overnight. The owner can change any of them.
- **No secret key exists anywhere.** Accounts and passwords are handled by checked functions inside the database. Even a leaked copy of the app gives nothing.
- **Closed by default.** Students can't write to any table. They change data only through functions that check who is asking.
- **Access ends at once.** Deactivating someone, or giving them a new password, also stops phones that are still logged in.
- **Passwords.** Students: 6 or more. Teachers: 8 or more, and they must replace the first one before using the panel. Easy ones like `123456` are refused. Five wrong guesses at the current password mean a 15-minute wait.
- **The owner's password** can't be reset in the app, only in Supabase (`supabase/recover-owner.sql`).
- **The panel logs out** after one hour without use, and when the browser closes, unless "Continuar conectado" is ticked: the reception computer is shared.
- **Two teachers on the same plan:** the second one is warned before replacing the first one's.
- **A plan is "old" after 3 months.** To be confirmed by the gym.
- **A new plan sent during a workout** appears when that workout ends.
- **Exercise pictures** are added in this repo, not in the panel, for now.
- **Leaving with something unsent** warns first, in both apps. In the panel, what a teacher changed while the internet was down is saved when it returns.
- **Publishing is by hand** ("Run workflow" on GitHub), and only if every test passes.

> **This repo is public.** Student data stays only on the gym's computer, in `private/`, which git ignores. Never commit student names, workouts, logins or secret keys, not even in an example or a screenshot.

## What's here

| Path | What |
|---|---|
| `app/src/aluno/` | Student app. `aluno.tsx` is what it does, `telas.tsx` is how it looks |
| `app/src/professor/` | Teacher panel, same split, with the data in `dados.ts` |
| `app/src/comum/` | Shared: server connection and workout math |
| `supabase/migrations/` | The database: tables, access rules, functions, catalog |
| `supabase/first-owner.sql` | Creates the owner's login, once |
| `scripts/convert_reps.mjs` | Turns the old reps text into data and lists, in `private/`, what a teacher must decide. Imports nothing |
| [`tasks/`](tasks/README.md) | Task board for building the app: `node tasks/board.mjs` |
| [`docs/migration-gaps.md`](docs/migration-gaps.md) | What the export carries over, what it doesn't (observações, load history, attendance…), and data quirks |
| [`docs/proposal/stack.md`](docs/proposal/stack.md) | Proposed stack: Supabase (like `fitnessreports`) + PWA, RLS-first; open decisions marked ⚖️ |
| [`docs/proposal/schema.sql`](docs/proposal/schema.sql) | First draft of the database. Replaced by `supabase/migrations/` |
| [`data/`](data/README.md) | Exercise catalog, ready to import |
| `private/` | Student workouts, raw exports and notes on the old app. Only on the gym's computer, not in git |
| `media/exercises/`, `media/thumbs/` | 776 exercise animations (webp, 330 MB) and a small still picture of each (3 MB), named by exercise id |
| [`scripts/build_data.py`](scripts/build_data.py) | Rebuilds `data/`, `media/` and `private/workouts.json` from the raw exports |

## Numbers
- 803 exercises in 15 muscle groups. 776 have an image and 27 don't ([`data/missing-media.md`](data/missing-media.md)).
- 135 workout plans for 90 students, with 441 days (treinos) and 3,734 exercise lines.
- Every `detalhe` string (`3x10-12 Normal desc 60`) parses into sets / reps / technique / rest.
- All but 3 workout exercise names resolve to a catalog exercise ([`data/exercise-aliases.json`](data/exercise-aliases.json)).

## Related
- `fitnessreports` is the gym's sales app, on the same GitHub account. This app reuses its conventions, with its own Supabase project.
