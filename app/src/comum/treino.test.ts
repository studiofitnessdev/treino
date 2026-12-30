import { describe, expect, it } from 'vitest';
import catalog from '../../../data/catalog.json';
import { gymDay, level, minutes, MUSCLE, nextDay, NOT_MUSCLES, repsShort, repsText, totals, type Recipe } from './treino';
const r = (x: Partial<Recipe> = {}): Recipe => ({ sets: 3, kind: 'reps', reps_min: 10, reps_max: 12, seconds: null, rest_s: 60, ...x });

describe('total de repetições', () => {
  it('keeps ranges and adds per group', () => {
    const t = totals([{ ...r(), group: 'Peito', name: 'a' }, { ...r({ sets: 4, reps_min: 12 }), group: 'Peito', name: 'b' }, { ...r({ reps_min: 15, reps_max: 15 }), group: 'Costas', name: 'c' }]);
    expect(t.groups).toEqual({ Peito: { min: 78, max: 84, sets: 7 }, Costas: { min: 45, max: 45, sets: 3 } });
    expect([t.min, t.max, t.sets]).toEqual([123, 129, 10]);
  });
  it('lists what has no fixed number instead of guessing', () => {
    const t = totals([{ ...r({ kind: 'falha' }), group: 'Peito', name: 'a' }, { ...r({ kind: 'tempo', seconds: 30 }), group: 'Abdominal', name: 'b' }, { ...r(), group: 'Cardio', name: 'c' }]);
    expect([t.max, t.left.length]).toEqual([0, 3]);
    expect(t.left[1].why).toBe('30 segundos por série');
  });
});
it('next workout goes round, and survives a new plan', () => {
  expect([nextDay(['A', 'B', 'C'], null), nextDay(['A', 'B', 'C'], 'A'), nextDay(['A', 'B', 'C'], 'C'), nextDay(['A', 'B'], 'D'), nextDay([], 'A')]).toEqual([0, 1, 0, 0, 0]);
});
it('texts', () => {
  expect([repsText(r()), repsText(r({ reps_min: 12 })), repsText(r({ kind: 'tempo', seconds: 600 })), repsShort(r({ kind: 'tempo', seconds: 90 })), repsShort(r({ kind: 'falha' }))]).toEqual(['10 a 12', '12', '10 minutos', '1 min 30', 'Máximo']);
});
it('minutes', () => expect(minutes(Array(6).fill(r()))).toBe(30));
it('levels', () => expect([0, 1, 2, 3, 4, 5, 6, 7, 20].map(level)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4]));
it("the gym's day, not the phone's", () => {
  expect(gymDay('2026-12-30T02:30:00Z')).toBe('2026-12-29');
  expect(gymDay('2026-12-30T03:30:00Z')).toBe('2026-12-30');
});
it('every catalog group is either on the figure or left out on purpose', () => {
  for (const g of new Set(catalog.map((e) => e.group))) expect(Boolean(MUSCLE[g]) !== NOT_MUSCLES.includes(g), g).toBe(true);
});
