import { expect, test } from 'vitest';
import { convertLine, convertReps } from './convert_reps.mjs';
const reps = (a, b) => ({ kind: 'reps', reps_min: a, reps_max: b }), tempo = (seconds) => ({ kind: 'tempo', seconds });
test.each([['10-12', reps(10, 12)], ['08-10', reps(8, 10)], ['8-10', reps(8, 10)], ['08 10', reps(8, 10)], ['08=10', reps(8, 10)], ['10-08', reps(8, 10)], ['15', reps(15, 15)], ['08', reps(8, 8)], ['10-10', reps(10, 10)],
  ['MAX', { kind: 'falha' }], ['max', { kind: 'falha' }], ['30 SEG', tempo(30)], ['60SEG', tempo(60)], ['2 MIN.', tempo(120)], ['2MIN', tempo(120)], ['30 MIN', tempo(1800)]])('%s converts', (raw, want) => expect(convertReps(raw)).toEqual(want));
test.each(['15/12/10', '3.3.3', 'P-L', 'Dead Stop', '15+10 ISO', '10-10 ISO', '10/10', '12 10 08', 'DROP SET', '08-10 + Drop Set', '3X20', '8X8', 'A+F', '08-19', '0', '999', '', null])('%s is asked, never guessed', (raw) => expect(convertReps(raw).ask).toBeTruthy());
const line = { exercise_id: 'X', sets: 3, reps: '10-12', rest_s: 60, technique: 'Drop Set' };
test('a whole line', () => expect(convertLine(line)).toEqual({ item: { exercise_id: 'X', sets: 3, rest_s: 60, technique: 'Drop set', ...reps(10, 12) } }));
test.each([['sets', null], ['sets', 31], ['rest_s', null], ['technique', 'Outra'], ['exercise_id', null]])('missing or strange %s (%s) is asked', (k, v) => expect(convertLine({ ...line, [k]: v }).ask).toHaveLength(1));
