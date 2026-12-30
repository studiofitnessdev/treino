// The panel's data: how it comes from the server and how it goes back.
import { animation, makeApi, plain, still } from '../comum/api';
import { NOT_MUSCLES, range, type Kind } from '../comum/treino';

export const api = makeApi('treino-professor');

export interface It { uid: number; ex: string; sets: number; kind: Kind; min: number; max: number; secs: number; rest: number; tech: string; tip: string }
export interface Dia { L: string; name: string; items: It[] }
export interface Plan { days: Dia[] }
export interface Ex { id: string; n: string; g: string; load: boolean; hidden: boolean; media: boolean; key: string }
export interface Person { id: string; role: string; user: string; name: string; sex: string; active: boolean; dob: string; phone: string; goal: string; note: string; since: string }
export interface Model { id: number; name: string; desc: string; isDefault: boolean; rev: number; days: Dia[] }
export interface Sent { id: number; at: string; days: Dia[] }
export interface Draft { plan: Plan; mname: string; mdesc: string }
export interface Me { id: string; role: string; name: string; username: string; active: boolean; temp_password: boolean }
export interface Data { me: Me; people: Person[]; team: Person[]; plans: Record<string, Sent>; models: Model[]; drafts: Record<string, Draft>; gym: string }

interface DbItem { exercise_id: string; sets: number; kind: Kind; reps_min: number | null; reps_max: number | null; seconds: number | null; rest_s: number; technique: string; tip: string | null }
interface DbPlan { id: number; student_id: string | null; template_name: string | null; template_note: string | null; is_default: boolean; rev: number; created_at: string; workout_days: { label: string; name: string; workout_items: DbItem[] }[] }
interface DbPerson { id: string; role: string; username: string; display_name: string; sex: string | null; active: boolean; created_at: string; student_details: { birth_date: string | null; phone: string | null; goal: string | null; health_note: string | null } | null }

let uid = 1;
export const newUid = () => uid++;
const days = (p: DbPlan): Dia[] => p.workout_days.map((d) => ({ L: d.label, name: d.name, items: d.workout_items.map((i) => ({ uid: newUid(), ex: i.exercise_id, sets: i.sets, kind: i.kind, min: i.reps_min ?? 10, max: i.reps_max ?? 12, secs: i.seconds ?? 30, rest: i.rest_s, tech: i.technique, tip: i.tip ?? '' })) }));
export const toDb = (p: Plan) => p.days.map((d) => ({ label: d.L, name: d.name.trim(), items: d.items.map((i) => ({ exercise_id: i.ex, sets: i.sets, kind: i.kind, reps_min: i.min, reps_max: i.max, seconds: i.secs, rest_s: i.rest, technique: i.tech, tip: i.tip })) }));
const person = (p: DbPerson): Person => { const d = p.student_details; return { id: p.id, role: p.role, user: p.username, name: p.display_name, sex: p.sex ?? '', active: p.active, since: p.created_at, dob: d?.birth_date ? d.birth_date.split('-').reverse().join('/') : '', phone: phoneMask(d?.phone ?? ''), goal: d?.goal ?? '', note: d?.health_note ?? '' }; };

/** The server returns at most 2000 rows at a time, so ask in pages until it runs out. */
async function every<T>(path: string): Promise<T[]> {
  const all: T[] = [];
  for (;;) { const page = await api.get<T[]>(`${path}&limit=1000&offset=${all.length}`); all.push(...page); if (page.length < 1000) return all; }
}
export async function loadExercises(): Promise<Record<string, Ex>> {
  const rows = await every<{ id: string; name: string; muscle_group: string; has_media: boolean; uses_weight: boolean; active: boolean }>('exercises?select=*&order=id');
  return Object.fromEntries(rows.map((e) => [e.id, { id: e.id, n: e.name, g: e.muscle_group, load: e.uses_weight, hidden: !e.active, media: e.has_media, key: plain(`${e.name} ${groupName(e.muscle_group)}`) }]));
}
export async function loadData(me: Me, gym: string): Promise<Data> {
  const [people, plans, drafts] = await Promise.all([
    every<DbPerson>('profiles?select=id,role,username,display_name,sex,active,created_at,student_details(birth_date,phone,goal,health_note)&order=id'),
    every<DbPlan>('workout_plans?select=id,student_id,template_name,template_note,is_default,rev,created_at,workout_days(label,name,workout_items(exercise_id,sets,kind,reps_min,reps_max,seconds,rest_s,technique,tip))&active=is.true&workout_days.order=position&workout_days.workout_items.order=position&order=id'),
    api.get<{ target: string; body: Draft }[]>('plan_drafts?select=target,body'),
  ]);
  const all = people.map(person);
  return {
    me, gym: phoneMask(gym), people: all.filter((p) => p.role === 'student'), team: all.filter((p) => p.role !== 'student').sort((a, b) => (a.role === 'owner' ? -1 : b.role === 'owner' ? 1 : a.name.localeCompare(b.name))),
    plans: Object.fromEntries(plans.filter((p) => p.student_id).map((p) => [p.student_id!, { id: p.id, at: p.created_at, days: days(p) }])),
    models: plans.filter((p) => p.template_name).map((p) => ({ id: p.id, name: p.template_name!, desc: p.template_note ?? '', isDefault: p.is_default, rev: p.rev, days: days(p) })).sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.name.localeCompare(b.name)),
    drafts: Object.fromEntries(drafts.filter((d) => Array.isArray(d.body?.plan?.days)).map((d) => { d.body.plan.days.forEach((x) => x.items.forEach((i) => { i.uid = newUid(); })); return [d.target, d.body]; })),
  };
}

export const GROUPS = ['Quadríceps', 'Posteriores', 'Glúteos', 'Abdutores e Adutores', 'Panturilha', 'Costas', 'Peito', 'Ombro', 'Bíceps', 'Tríceps', 'Antebraço', 'Abdominal'];
export const ALL_GROUPS = [...GROUPS, ...NOT_MUSCLES];
/** The catalog spells it "Panturilha"; people should read it right. */
export const groupName = (g: string) => (g === 'Panturilha' ? 'Panturrilha' : g);
export const small = (e: Ex) => (e.media ? still(e.id) : '');
export const moving = (e: Ex) => (e.media ? animation(e.id) : '');

export interface Sum { lo: number; hi: number; sets: number; by: Record<string, { lo: number; hi: number }> }
export function totals(plan: Plan, ex: (id: string) => Ex) {
  const G: Record<string, Sum> = {}, left: { n: string; why: string }[] = [];
  for (const d of plan.days) for (const it of d.items) {
    const c = ex(it.ex);
    if (!GROUPS.includes(c.g)) { left.push({ n: c.n, why: `${c.g.toLowerCase()} não entra na conta` }); continue; }
    if (it.kind !== 'reps') { left.push({ n: c.n, why: it.kind === 'falha' ? 'até a falha, sem número fixo' : `${it.secs} segundos por série` }); continue; }
    const o = (G[c.g] ??= { lo: 0, hi: 0, sets: 0, by: {} }), b = (o.by[d.L] ??= { lo: 0, hi: 0 }), lo = it.sets * it.min, hi = it.sets * it.max;
    o.lo += lo; o.hi += hi; o.sets += it.sets; b.lo += lo; b.hi += hi;
  }
  return { G, left };
}
const fmt = (n: number) => n.toLocaleString('pt-BR');
export const spread = (lo: number, hi: number) => (lo === hi ? fmt(lo) : range(lo, hi) && `${fmt(lo)} a ${fmt(hi)}`);
export const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
/** Compares only what matters, field by field: the database gives fields back in another order. */
export const same = (a: Plan, b: Plan) => { const f = (p: Plan) => JSON.stringify(p.days.map((d) => [d.L, d.name, d.items.map((i) => [i.ex, i.sets, i.kind, i.kind === 'reps' ? [i.min, i.max] : i.kind === 'tempo' ? i.secs : 0, i.rest, i.tech, i.tip])])); return f(a) === f(b); };

export function phoneMask(x: string): string {
  const n = x.replace(/\D/g, ''), d = (/^\s*\+?55/.test(x) && n.length > 11 ? n.slice(2) : n).slice(0, 11); // pasting with +55 works
  if (d.length < 3) return d;
  const cut = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.length > 6 ? `${d.slice(2, cut)}-${d.slice(cut)}` : d.slice(2)}`;
}
export function dateMask(x: string): string { const d = x.replace(/\D/g, '').slice(0, 8); return d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; }
export function ageOf(dob: string, today: string): number | null {
  const m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(dob);
  if (!m) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1]), [y, mo, da] = today.split('-').map(Number);
  if (d.getDate() !== +m[1] || d.getMonth() !== +m[2] - 1) return null;
  const a = y - +m[3] - (+m[2] > mo || (+m[2] === mo && +m[1] > da) ? 1 : 0);
  return a >= 5 && a <= 110 ? a : null;
}
export function userFor(name: string): string {
  const w = plain(name).replace(/[^a-z ]/g, '').split(' ').filter((x) => x.length > 2);
  return w.length ? w[0] + (w.length > 1 ? `.${w.at(-1)}` : '') : '';
}
export function freeUser(name: string, taken: (u: string) => boolean): string { const u = userFor(name); let x = u; for (let n = 2; x && taken(x); n++) x = u + n; return x; }
export function nameError(models: Model[], name: string, id: number | null): string {
  const f = (x: string) => x.trim().toLowerCase();
  if (!f(name)) return 'Dê um nome ao modelo para salvar.';
  return models.some((m) => m.id !== id && f(m.name) === f(name)) ? 'Já existe um modelo com esse nome. Escolha outro.' : '';
}
