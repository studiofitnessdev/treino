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
writeFileSync(new URL('../supabase/migrations/20261229000004_catalog.sql', import.meta.url),
  `-- Made by scripts/build_seed.mjs from data/catalog.json: ${list.length} exercises.\ninsert into public.exercises (id, name, muscle_group, has_media, uses_weight) values\n${rows.join(',\n')}\non conflict (id) do nothing;\n`);
console.log(list.length, 'exercises,', list.filter(usesWeight).length, 'with weight');
