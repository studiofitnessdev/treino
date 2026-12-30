// Turns the old free-text reps into the new app's data (card F-14). Run it on the gym's computer:
//   node scripts/convert_reps.mjs
// It reads private/workouts.json, imports nothing, and writes private/reps-review.md for a teacher.
// The rule: convert only what has one possible meaning. Everything else is asked, never guessed.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const TECHNIQUES = { normal: 'Normal', 'drop set': 'Drop set', 'rest-pause': 'Rest-pause', 'cluster set': 'Cluster set', 'cadência controlada': 'Cadência controlada' };
const ask = (why) => ({ ask: why });

export function convertReps(raw) {
  const s = String(raw ?? '').trim().toLowerCase();
  if (!s) return ask('sem repetições');
  if (s === 'max') return { kind: 'falha' };
  let m = /^(\d+)\s*(seg|min)\.?$/.exec(s);
  if (m) { const seconds = +m[1] * (m[2] === 'min' ? 60 : 1); return seconds >= 5 && seconds <= 7200 ? { kind: 'tempo', seconds } : ask('tempo fora do normal'); }
  if (/^\d+$/.test(s)) return range(+s, +s);
  m = /^(\d+)\s*[-= ]\s*(\d+)$/.exec(s); // 10-12, 08=10, 08 10, and 10-08 typed backwards
  if (m) return range(Math.min(+m[1], +m[2]), Math.max(+m[1], +m[2]));
  return ask('não dá para saber');
}
function range(a, b) {
  if (a < 1 || b > 200) return ask('número fora do normal');
  if (b - a > 6) return ask('faixa larga demais, parece erro de digitação');
  return { kind: 'reps', reps_min: a, reps_max: b };
}
/** One old line. `ask` lists everything a teacher has to answer before it can be imported. */
export function convertLine(x) {
  const r = convertReps(x.reps), asks = [];
  if (r.ask) asks.push(`Repetições "${x.reps ?? ''}": ${r.ask}`);
  if (!Number.isInteger(x.sets)) asks.push('Sem número de séries'); else if (x.sets < 1 || x.sets > 10) asks.push(`${x.sets} séries: parece erro de digitação`);
  if (!Number.isInteger(x.rest_s)) asks.push('Sem descanso'); else if (x.rest_s < 0 || x.rest_s > 900) asks.push(`Descanso de ${x.rest_s} s`);
  const technique = TECHNIQUES[String(x.technique ?? 'Normal').trim().toLowerCase()];
  if (!technique) asks.push(`Técnica "${x.technique}"`);
  if (!x.exercise_id) asks.push('Exercício não encontrado no catálogo');
  return asks.length ? { ask: asks } : { item: { exercise_id: x.exercise_id, sets: x.sets, rest_s: x.rest_s, technique, ...r } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = new URL('../private/', import.meta.url), from = new URL('workouts.json', dir);
  if (!existsSync(from)) { console.error('private/workouts.json is not on this computer.'); process.exit(2); }
  const groups = new Map(); let ok = 0, waiting = 0;
  for (const p of JSON.parse(readFileSync(from, 'utf8'))) for (const d of p.days) for (const x of d.exercises) {
    const r = convertLine(x);
    if (r.item) { ok++; continue; }
    waiting++;
    for (const a of r.ask) groups.set(a, [...(groups.get(a) ?? []), `${p.student}, ficha ${p.student_plan_n} de ${p.student_plan_total}, ${d.label}: ${x.exercise_name}`]);
  }
  const list = [...groups].sort((a, b) => b[1].length - a[1].length);
  writeFileSync(new URL('reps-review.md', dir), `# Para um professor decidir\n\n${ok} linhas convertidas sozinhas. ${waiting} esperam uma resposta.\n\n${list.map(([a, l]) => `## ${a} (${l.length})\n${l.map((x) => `- ${x}`).join('\n')}\n`).join('\n')}`);
  console.log(`${ok} lines converted, ${waiting} for a teacher, ${list.length} questions. Nothing was imported. See private/reps-review.md`); // counts only: no names on the screen
}
