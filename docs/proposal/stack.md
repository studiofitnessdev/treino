# Proposed stack (draft: decisions marked ⚖️ are open)

## Principles
1. **Security lives in the database.** Every table gets Postgres Row Level Security. The frontend only holds the public (publishable) key. A student's session can read and write only that student's rows, whatever the client code does.
2. **Same platform as `fitnessreports`** (the gym's sales app, `~/Repositories/fitnessreports`): Supabase, region São Paulo, the `studiofitnessdev` account. One vendor and one bill, and roles and patterns already proven there (`profiles.role`, `is_staff()`, `is_owner()`, public sign-up disabled, internal e-mails as usernames).
3. **PWA, not app stores.** Students open the app from a WhatsApp link today, and an installable PWA keeps that flow. There are no store fees or reviews, and it updates instantly.

## Pieces
| Concern | Choice |
|---|---|
| Database + auth + storage | **Supabase** (Postgres, Auth, Storage), São Paulo |
| Student login | Supabase Auth with **username + password**, mapped to an internal e-mail (`<username>@alunos.studiofitness.app`, never mailed), like `fitnessreports` does for staff. Public sign-up OFF; staff create the accounts. Built-in rate limiting. Students can change their password, and staff can reset it (a `security definer` RPC, like `set_teacher_password`). |
| Exercise media | Files named `<exercise id>.webp`. **Decided 2026-12-28:** public files, served by GitHub Pages with the app. |
| Student app | ⚖️ **Plain HTML/CSS/JS** like `fitnessreports` (no build, tiny), or **Vite + TypeScript + (Preact\|React)**. The student app has more state than the sales app (bottom sheet, charts, calendar, offline checklist), so Vite + TS is the recommendation. |
| Admin app (later) | Second app in the same repo (`apps/admin`), sharing types and the Supabase schema. |
| Hosting | **GitHub Pages** (decided 2026-12-28). Static hosting is fine here, because the app holds no secrets and the database enforces all access. |
| Offline | A service worker caches the app shell and the current plan's media. The workout checklist and load inputs queue locally and sync when back online. Unlike today, the server copy is the source of truth. |

## Supabase project
**Decided 2026-12-21: a new project**, separate from `fitnessreports`: full isolation and its own free-plan quota. Linking to sales data would go through an explicit sync later.

## Repo layout (planned)
```
apps/student/        PWA for alunos (this phase)
apps/admin/          trainer/owner panel (next phase)
supabase/            schema + migrations (draft: docs/proposal/schema.sql)
data/                exercise catalog
private/             student data, only on the gym's computer (not in git)
media/exercises/     exercise animations, named by catalog id
scripts/             data build / import scripts
```
