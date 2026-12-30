// Workout rules shared by both apps. No screen code here, so it can be tested alone.
export type Kind = 'reps' | 'falha' | 'tempo';
export interface Recipe {
  sets: number;
  kind: Kind;
  reps_min: number | null;
  reps_max: number | null;
  seconds: number | null;
  rest_s: number;
}
export const NOT_MUSCLES = ['Cardio', 'Alongamento', 'Corpo Inteiro'];

/** Total reps per muscle group. A range stays a range, nothing is rounded, and what can't be counted is listed apart. */
export function totals(items: (Recipe & { group: string; name: string })[]) {
  const groups: Record<string, { min: number; max: number; sets: number }> = {};
  const left: { name: string; why: string }[] = [];
  let min = 0, max = 0, sets = 0;
  for (const it of items) {
    if (NOT_MUSCLES.includes(it.group)) { left.push({ name: it.name, why: it.group.toLowerCase() }); continue; }
    if (it.kind === 'falha') { left.push({ name: it.name, why: 'até a falha, sem número fixo' }); continue; }
    if (it.kind === 'tempo') { left.push({ name: it.name, why: `${time(it.seconds ?? 0)} por série` }); continue; }
    const a = it.sets * (it.reps_min ?? 0), b = it.sets * (it.reps_max ?? 0), g = (groups[it.group] ??= { min: 0, max: 0, sets: 0 });
    g.min += a; g.max += b; g.sets += it.sets;
    min += a; max += b; sets += it.sets;
  }
  return { min, max, sets, groups, left };
}

export const range = (min: number, max: number) => (min === max ? String(min) : `${min} a ${max}`);
export const time = (s: number) => (s >= 60 && s % 60 === 0 ? (s === 60 ? '1 minuto' : `${s / 60} minutos`) : s > 90 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} segundos`);
export const timeShort = (s: number) => (s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)} min ${s % 60}` : `${s / 60} min`);
export const repsText = (r: Recipe) => (r.kind === 'reps' ? range(r.reps_min!, r.reps_max!) : r.kind === 'tempo' ? time(r.seconds!) : 'o máximo');
export const repsShort = (r: Recipe) => (r.kind === 'reps' ? range(r.reps_min!, r.reps_max!) : r.kind === 'tempo' ? timeShort(r.seconds!) : 'Máximo');

/** A → B → C → A. Follows the day's name, so it still works after the teacher sends a new plan. */
export function nextDay(labels: string[], lastLabel: string | null): number {
  const i = lastLabel === null ? -1 : labels.indexOf(lastLabel);
  return labels.length ? (i + 1) % labels.length : 0;
}

/** About 45 s per set plus the rest, in steps of 5 minutes. */
export function minutes(items: Recipe[]): number {
  const s = items.reduce((a, i) => a + i.sets * ((i.kind === 'tempo' ? i.seconds! : 45) + i.rest_s), 0);
  return Math.max(5, Math.round(s / 300) * 5);
}

/** Catalog group → muscle on the finish figure. Forearm has no drawing but still shows in the list. */
export const MUSCLE: Record<string, string> = {
  Peito: 'peito', Costas: 'costas', Ombro: 'ombro', Bíceps: 'biceps', Tríceps: 'triceps', Abdominal: 'abd', Quadríceps: 'quad',
  Posteriores: 'post', Glúteos: 'gluteo', 'Abdutores e Adutores': 'gluteo', Panturilha: 'pant', Antebraço: 'antebraco',
};
export const level = (sets: number) => (sets <= 0 ? 0 : sets <= 2 ? 1 : sets <= 4 ? 2 : sets <= 6 ? 3 : 4);

const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });
/** Calendar day at the gym (yyyy-mm-dd), whatever the phone's time zone is. */
export const gymDay = (d: Date | string = new Date()) => parts.format(typeof d === 'string' ? new Date(d) : d);
export const dm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
export const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const WEEKDAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
export const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
export const uuid = () => crypto.randomUUID();
