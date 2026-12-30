# Foundation
What both apps need before their screens can work.

## F-01 · Decide the web address
status: done
labels: decision, owner
size: S

Students open `studiofitnessdev.github.io/treino/` and teachers open `studiofitnessdev.github.io/treino/professor/`.

- [x] Owner picks the name: `treino`

## F-02 · Put this repo on GitHub
status: doing
needs: F-01
size: S

Free GitHub Pages needs a public repo, so this repo has no student data. That stays in `private/`, only on the gym's computer.

- [x] Student data taken out of the files and the history
- [x] Empty public repo `treino` created on `studiofitnessdev`
- [x] First push, using the `github-studiofitnessdev` SSH host
- [x] A pre-commit check refuses `private/`, workout exports, `.env` files and secret keys
- [ ] Private backup of `private/` somewhere besides this computer

## F-03 · Set up the project
status: done
labels: decision
needs: F-02
size: M

Recommended in `docs/proposal/stack.md`: Vite + TypeScript, built by a GitHub Action. Fitness reports is plain HTML/JS with no build, which is the simpler alternative.

- [x] Confirm Vite + TypeScript or plain JS
- [x] Two apps (student, teacher) that share code but load separately
- [x] Works under the repo path, not only at the site root
- [x] Tests and type check run on every push

Vite + TypeScript + Preact, chosen on 2026-12-29. Checks run on GitHub on every push.

## F-04 · Shared look and motion
status: review
needs: F-03
size: M

Bring the prototypes' visual rules into code once, for both apps.

- [x] Colours, light and dark, normal and large text
- [x] Atkinson Hyperlegible served from our own site
- [ ] Buttons: main 60 px, secondary 52 px, header 48 px; labels never wrap; student text at least 17 px
- [ ] Transitions of 0.3 s at most, and none with "Reduzir movimento" on
- [x] Shared parts: confirm sheet, toast with undo, loading, error and "sem internet" states

## F-05 · Create the new Supabase project
status: todo
labels: owner
size: S

Separate from fitness reports. The free plan allows 2 active projects, and fitness reports uses one. Do these in order. Publishing comes last, in L-01.

- [ ] Check that a free project slot is available
- [ ] Create it in São Paulo; keep the database password somewhere safe, never in this repo
- [ ] Authentication → Sign In / Providers: turn off "Allow new users to sign up". Leave anonymous sign-ins off
- [ ] Put the database in: `npx supabase login`, `npx supabase link --project-ref <id>`, `npx supabase db push`
- [ ] SQL Editor: run `supabase/first-owner.sql` and note the username and first password it shows
- [ ] Put the address and the **publishable** key in `.env.local`. The secret key is never needed
- [ ] `npm run test:live` finds nothing open
- [ ] `npm run dev`, enter the panel as the owner and create a new password
- [ ] Academia: set the gym's WhatsApp. Until then "Esqueci minha senha" has no number to open

## F-06 · Finish the database schema
status: done
needs: F-05
size: L

Start from `docs/proposal/schema.sql`. The draft is behind the prototypes.

- [x] Structured reps: kind (reps, falha, tempo), min, max, seconds. The draft still has free text
- [x] Student details: sex, birth date, goal, health note, WhatsApp
- [x] "Como foi o treino?" (Leve, Bom, Pesado) on the session
- [x] Teacher drafts that haven't been sent
- [x] Templates, including the default one
- [x] Weight history keeps working when a plan is replaced
- [x] Gym settings: one WhatsApp number
- [x] Remove the dropped nutrition table
- [x] Changes kept as numbered migrations

In `supabase/migrations/`. `docs/proposal/schema.sql` is only the old draft.

## F-07 · Access rules, tested by role
status: done
labels: security
needs: F-06
size: L

The most important card: students' data depends on it. Rules live in the database, not on the screen.

- [x] A student reads only their own plan, weights and sessions
- [x] A student can't change a plan, a role or another student's data
- [x] Teachers and owner read and write plans; having an account is not enough to be staff
- [x] Drafts and templates are invisible to students
- [x] Without login, nothing is readable
- [x] Automated tests for each rule, as student, other student, teacher, owner and logged out

`npm run test:db` tries every table and function as seven kinds of person, on a local database. L-04 repeats it on the real project.

## F-08 · Create, reset and disable accounts
status: done
labels: security
needs: F-07
size: M

Accounts are made by checked functions inside the database, so no secret key exists anywhere. The first owner is made once with `supabase/first-owner.sql`; a forgotten owner password with `supabase/recover-owner.sql`.

- [x] Create a student with a username and first password
- [x] Reset a password
- [x] Disable an account and end its open sessions
- [x] Only the owner can create or disable teachers

## F-09 · Login shared by both apps
status: review
needs: F-07
size: M

Username and password, turned into an internal e-mail that never receives mail, like fitness reports.

- [ ] Limit on repeated attempts, with a clear message
- [x] Same error for wrong user and wrong password
- [x] Session stays open; a refused session goes back to login
- [x] A student who opens the teacher app is sent to the student app

The limit is the one Supabase brings. Still to be tried on the real project.

## F-10 · Import the exercise catalog
status: doing
labels: data
needs: F-06
size: M

803 exercises in 15 groups, from `data/catalog.json`.

- [x] Import script that can run again safely
- [ ] Teacher decides the 3 unknown names in `data/exercise-aliases.json`
- [ ] Merge near-duplicates listed in `docs/migration-gaps.md`
- [x] Mark exercises that don't use weight, so the app hides "Peso"

"Usa peso" was a first guess by group and name: 626 of 803. Teachers correct it in Exercícios.

## F-11 · Confirm we may use the exercise animations
status: done
labels: decision, owner
size: S

- [x] Owner confirmed the gym may use them
- [x] They can be public files

## F-12 · Shrink and publish the animations
status: doing
labels: data
needs: F-03
size: M

776 files, 346 MB, already in this repo. GitHub Pages allows sites up to 1 GB and about 100 GB of traffic a month, so they can be published with the app.

- [ ] Smaller animation for the exercise screen
- [x] Small still picture for lists, so the teacher's catalog doesn't load hundreds of animations
- [x] Files named by exercise id
- [x] Saved on the phone after the first time
- [x] The media address is one setting, so it can move to Cloudflare (L-08)

## F-13 · Fill in the missing animations
status: todo
labels: data, owner
needs: F-12
size: S

27 exercises have no picture. Three of them appear in 31, 28 and 21 plan lines, so do those first (`data/missing-media.md`).

- [ ] The three most used
- [ ] The rest, or a clear placeholder

## F-14 · Convert the old reps text
status: doing
labels: data, decision
needs: F-06
size: M

74 different ways of writing reps become structured data. The rules are in `docs/migration-gaps.md`.

- [x] Ranges, "MAX" and seconds converted automatically
- [ ] Teacher decides the odd ones: `15/12/10`, `3.3.3`, `P-L`, `Dead Stop`, `15+10 ISO`
- [ ] Missing rest (5 lines) and missing sets (2 lines) listed for a teacher
- [x] Tests with real values from the export

`node scripts/convert_reps.mjs`: 3,610 of 3,734 lines convert alone. The other 124 are 44 questions in `private/reps-review.md`, on the gym's computer, for a teacher.

## F-15 · Import the current plans
status: todo
labels: data, decision
needs: F-08, F-10, F-14
size: L

135 plans for 90 names, with shortened names and no dates. They are in `private/`, so the import runs on the gym's computer and never on GitHub. 40 students have more than one plan.

- [ ] Gym decides: import plans, or start everyone with a new one
- [ ] Staff match each plan to a real student and pick the current one, and fill in the student's sex
- [ ] Day names that aren't letters are kept
- [ ] Trial run first, checked by a teacher

## F-16 · Answer the open questions with the gym
status: done
labels: decision, owner
size: S

- [x] Where does the "60" in "18 de 60 treinos" come from? Dropped: no workout goal for now
- [x] What happens in the app when a student's membership ends? A teacher deactivates the student, and the login is blocked with a kind message
- [x] Which WhatsApp number answers students, and which one resets passwords? The same one for both
- [x] Who creates new students? Any teacher

## F-17 · Privacy
status: todo
labels: security, owner
needs: F-06
size: M

Health notes such as "dor no joelho" are sensitive data under the LGPD.

- [ ] Short privacy text students can read in the app
- [ ] Decide who sees the health note, and get the student's consent
- [ ] Way to export and delete one student's data
- [ ] No personal data in logs or in the public repo

The database can already export or erase one student (`export_student`, `erase_student`, owner only). There is no screen for it yet.

## F-18 · Shared workout math
status: done
needs: F-03
size: M

One tested piece of code used by both apps.

- [x] Reps per muscle group: sets × reps, ranges stay ranges, nothing rounded
- [x] Not counted: until failure, timed, cardio, stretching and whole body
- [x] Catalog groups matched to the finish figure's muscles
- [x] Which workout comes next: A → B → C → D → A
- [x] Days and months follow the gym's time zone
