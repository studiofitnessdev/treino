# What the export does and doesn't carry over

## In the export (ready to import)
- **Exercise catalog**: 803 exercises in 15 muscle groups, with 776 images (`data/catalog.json`, `media/exercises/`).
- **Plans**: 135 plans for 90 student names. Each has days (A–E or free-form labels) and exercises with sets, reps, technique and rest (`private/workouts.json`, not in git).

## Shown in the app but NOT in the export
These either need a second export from the old system, or they start empty in the new app.

| Data | Where it shows | Note |
|---|---|---|
| **Observações** per exercise per student (e.g. machine settings) | Execução sheet | Trainers will want these back. They're the most valuable missing piece. |
| **Load history** (kg per exercise over time) | Evolução de Carga | Stored only in each phone's browser, so it can't be exported from the server. Students start from zero unless they type it in. |
| **Plan goal** (the `60` in 17/60) and **sessions done** (`17`) | Início, Frequência | The new app has no plan goal, so the `60` isn't needed. |
| **Attendance / finished-workout dates** | Frequência calendar | |
| **Current day** (Treino Atual) | Treino | Can default to A. |
| **Calorie / macro targets** and any food logs | Início, Nutri | |
| **Logins** (usernames, passwords) | Login | Passwords can't be migrated in a usable form, and shouldn't be. Issue new ones (or a first-access flow). |
| **Plan dates / which plan is current** | n/a | 40 students have 2–5 plans in the export, with no dates. The export order may or may not mean "latest last". See `student_plan_n` in `workouts.json` and confirm with the gym before importing. |
| **Link to the gym's client record** (CPF etc.) | n/a | Names are anonymized, so matching to `fitnessreports` clients must be done by staff. |

## Data quirks to fix while importing
- 23 days have free-form labels instead of letters (`Segunda-Sexta`, `ABDOMEN ( TER QUI) OU (SEG QUA SEX)`, `Inferior 1`…). `letter` is `null` for those, and `label` is kept.
- Reps is free text with 74 distinct values (`10-12`, `08-10`, `8-10`, `08 10`, `08=10`, `3.3.3`, `MAX`/`max`, `P-L`, `30 SEG`, `10+10 ISO`…). Keep it as text. Normalize the display (`8-10` vs `08-10`) in the UI, not in the data.
  - The new teacher panel stores reps as structured data (`kind` reps|falha|tempo, `min`, `max`, `secs`) so the "Total de repetições" per muscle group is always computable. While importing, map `10-12`/`08-10`/`08 10`/`08=10`/`10-08` to min/max, `MAX`/`max` to `falha`, and `30 SEG`/`40 SEG`/`30 MIN` to `tempo`. Values that don't fit need a decision: per-set lists (`15/12/10`, `20/15/12`), clusters (`3.3.3`, `4.4.4`), `P-L`, `Dead Stop`, `15+10 ISO`, `DROP SET` as reps. Until they're decided, those lines are left out of the total and flagged.
- 5 lines have no rest (`desc`) and 2 lines have no set count.
- `(sem cadastro · AL-xxx)` = a plan with no registered student. One of them looks like a test plan, since its exercises use generic names.
- 3 exercise names still need a trainer's decision (`data/exercise-aliases.json`, `exercise_id: null`).
- The catalog has near-duplicates to merge: `Navy Seal Burpee` / `Nave Seal Burpee`, `Panturilha` / `Panturrilha Leg Press 30°`. `NAVYSEALBUR` and `PANTLEG30GZ` are placeholder ids.
- 27 catalog entries have no image (`data/missing-media.md`), and 3 of them are used in 31, 28 and 21 plan lines.
