#!/usr/bin/env node
// Turns data/catalog.json into a migration that can run again safely. Exercises already edited by a teacher keep their changes.
//   node scripts/build_seed.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const list = JSON.parse(readFileSync(new URL('../data/catalog.json', import.meta.url), 'utf8'));
const q = (s) => `'${s.replace(/'/g, "''")}'`;
// First guess only; teachers correct it with "Usa peso" in Exercícios.
const NO_WEIGHT = /abdominal|prancha|alongamento|mobilidade|burpee|corrida|esteira|bicicleta|polichinelo|flex[aã]o de bra|barra fixa|pular|salto|corda naval|escalador|mountain|isometria/i;
const usesWeight = (e) => !['Alongamento', 'Cardio', 'Corpo Inteiro', 'Abdominal'].includes(e.group) && !NO_WEIGHT.test(e.name);
const rows = list.map((e) => `(${q(e.id)}, ${q(e.name.trim())}, ${q(e.group)}, ${Boolean(e.media)}, ${usesWeight(e)})`);
// Treino Básico: an example until the gym sends its own. Teachers change it in Modelos de treino.
const BASIC = [['QJZ47ZVZG0', 12], ['7XH46J2KS9', 12], ['QR6VT54989', 12], ['X7JVUBASNV', 12], ['CQIZLDC7U3', 12], ['X5ZOEHLAR1', 15]];
for (const [id] of BASIC) if (!list.some((e) => e.id === id)) throw new Error(`Treino Básico uses ${id}, which is not in the catalog`);
const basic = `
with p as (insert into public.workout_plans (template_name, template_note, is_default) values ('Treino Básico', 'Exemplo: troque pelo treino da academia', true) returning id),
     d as (insert into public.workout_days (plan_id, position, label, name) select id, 0, 'A', 'Corpo todo' from p returning id)
insert into public.workout_items (day_id, position, exercise_id, sets, kind, reps_min, reps_max, rest_s)
select d.id, x.position, x.exercise_id, 3, 'reps', x.reps, x.reps, 60 from d, (values ${BASIC.map(([id, n], i) => `(${i}, '${id}', ${n})`).join(', ')}) as x (position, exercise_id, reps);
`;
writeFileSync(new URL('../supabase/migrations/20261229000004_catalog.sql', import.meta.url),
  `-- Made by scripts/build_seed.mjs from data/catalog.json: ${list.length} exercises.\ninsert into public.exercises (id, name, muscle_group, has_media, uses_weight) values\n${rows.join(',\n')}\non conflict (id) do nothing;\n${basic}`);
console.log(list.length, 'exercises,', list.filter(usesWeight).length, 'with weight');
