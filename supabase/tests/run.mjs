// Tries to break the access rules as each kind of person. Run: npm run test:db (needs `npx supabase start`).
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { call, item, login, reset, rpc, sql } from './lib.mjs';

let n = 0; const fails = [];
const t = async (name, fn) => { try { await fn(); n++; } catch (e) { fails.push(`${name}: ${String(e.message).split('\n').slice(0, 6).join(' ')}`); } };
const denied = (r, what) => assert(!r.ok && ([400, 401, 403, 404].includes(r.status) || r.json?.code === '55000' /* read-only view */), `${what} answered ${r.status} ${JSON.stringify(r.json)?.slice(0, 120)}`);
const tok = async (u, p) => { const r = await login(u, p); assert(r.ok, `login ${u} ${JSON.stringify(r.json)}`); return r.json.access_token; };
const ex = sql(`select id from public.exercises where uses_weight order by id limit 4`).split('\n');
const D = (tip = '') => [{ label: 'A', name: 'Pernas', items: [item(ex[0], { tip }), item(ex[1], { kind: 'tempo', seconds: 30 })] }, { label: 'B', name: 'Costas', items: [item(ex[2], { kind: 'falha' })] }];
const person = (name, username, extra = {}) => ({ name, username, sex: 'mulher', birth_date: '1960-05-10', phone: '11900000000', goal: 'Fortalecimento', ...extra });

// ---------- people
const o = reset(), P = { out: undefined };
P.owner = await tok(o.username, o.password);
const mk = async (fn, token, body) => { const r = await rpc(fn, token, body); assert(r.ok, `${fn} ${JSON.stringify(r.json)}`); return r.json; };
const T1 = await mk('create_teacher', P.owner, { p_name: 'Prof Um', p_username: 'prof.um' }), T2 = await mk('create_teacher', P.owner, { p_name: 'Prof Dois', p_username: 'prof.dois' });
P.teacher = await tok('prof.um', T1.password); P.exTeacher = await tok('prof.dois', T2.password);
const S1 = await mk('create_student', P.teacher, { d: person('Aluna Um', 'aluna.um', { health_note: 'NOTA-SECRETA', health_consent: true }) });
const S2 = await mk('create_student', P.teacher, { d: person('Aluna Dois', 'aluna.dois') });
const S3 = await mk('create_student', P.teacher, { d: person('Aluna Pausada', 'aluna.pausada') });
P.student = await tok('aluna.um', S1.password); P.other = await tok('aluna.dois', S2.password); P.paused = await tok('aluna.pausada', S3.password);
const plan1 = await mk('send_plan', P.teacher, { p_student: S1.id, p_days: D('dica'), p_seen: null });
await mk('send_plan', P.teacher, { p_student: S2.id, p_days: D(), p_seen: null }); await mk('send_plan', P.teacher, { p_student: S3.id, p_days: D(), p_seen: null });
const tpl = await mk('save_template', P.teacher, { p_id: null, p_name: 'Modelo Teste', p_note: null, p_days: D(), p_rev: null });
await call('/rest/v1/plan_drafts', { token: P.teacher, method: 'POST', body: { target: `aluno:${S1.id}`, body: { x: 1 } } });
await call('/rest/v1/plan_drafts', { token: P.exTeacher, method: 'POST', body: { target: `aluno:${S1.id}`, body: { x: 2 } } });
const app = async (token) => (await rpc('my_app', token)).json;
const sess = async (token, a, k = 0) => { const day = a.plan.days[k], id = randomUUID(); const r = await rpc('save_session', token, { p_id: id, p_day: day.id, p_started: new Date().toISOString(), p_finished: null, p_sets: { [day.items[0].id]: 2 }, p_weights: { [day.items[0].exercise_id]: 20 }, p_feel: null }); return { id, day, r }; };
const a1 = await app(P.student), a2 = await app(P.other), a3 = await app(P.paused);
const w1 = await sess(P.student, a1), w2 = await sess(P.other, a2), w3 = await sess(P.paused, a3);
await mk('set_student_active', P.teacher, { p_id: S3.id, p_active: false }); await mk('set_teacher_active', P.owner, { p_id: T2.id, p_active: false });

// ---------- what each person may read. Every table must be listed here, or the test fails.
const own = (id) => (rows) => rows.every((r) => (r.student_id ?? r.id) === id);
const READ = { //                 student       other   teacher owner  | out, paused and exTeacher always 0 (except paused's own profile)
  profiles: { student: 1, other: 1, teacher: 4, owner: 6, paused: 1 },
  student_details: { teacher: 3, owner: 3 }, gym_settings: { teacher: 1, owner: 1 },
  exercises: { student: 'some', other: 'some', teacher: 'some', owner: 'some' },
  workout_plans: { student: 1, other: 1, teacher: 4, owner: 4 }, workout_days: { student: 2, other: 2, teacher: 8, owner: 8 }, workout_items: { student: 3, other: 3, teacher: 12, owner: 12 },
  plan_drafts: { teacher: 1 }, workout_sessions: { student: 1, other: 1, teacher: 3, owner: 3 }, load_logs: { student: 1, other: 1, teacher: 3, owner: 3 }, finished_sessions: {},
};
const tables = sql(`select c.relname from pg_class c where c.relnamespace='public'::regnamespace and c.relkind in ('r','v','m','p','f') order by 1`).split('\n');
await t('every table is covered', () => assert.deepEqual(tables, Object.keys(READ).sort()));
for (const table of tables) for (const who of ['out', 'student', 'other', 'paused', 'teacher', 'exTeacher', 'owner']) {
  await t(`${who} reads ${table}`, async () => {
    const r = await call(`/rest/v1/${table}?select=*`, { token: P[who] }), want = READ[table][who] ?? 0;
    if (who === 'out') return denied(r, 'logged out');
    assert(r.ok, JSON.stringify(r.json)); if (want === 'some') assert(r.json.length > 700); else assert.equal(r.json.length, want);
    if (who === 'student' && table !== 'exercises' && table !== 'workout_days' && table !== 'workout_items') assert(own(S1.id)(r.json), 'saw someone else');
  });
  await t(`${who} can't write ${table}`, async () => {
    const staff = who === 'teacher' || who === 'owner';
    if (staff && ['exercises', 'plan_drafts'].includes(table)) return;
    const col = { profiles: { role: 'owner' }, student_details: { goal: 'x' }, gym_settings: { whatsapp: '11911111111' }, exercises: { name: 'invadido' }, workout_plans: { rev: 9 }, workout_days: { name: 'x' }, workout_items: { sets: 9 }, plan_drafts: { body: {} }, workout_sessions: { sets_total: 99 }, load_logs: { weight_kg: 1 }, finished_sessions: { feel: 'Bom' } }[table];
    const key = { plan_drafts: 'target', student_details: 'student_id', load_logs: 'student_id' }[table] ?? 'id', prefer = { prefer: 'return=representation' };
    for (const method of ['PATCH', 'DELETE']) { const r = await call(`/rest/v1/${table}?${key}=not.is.null`, { token: P[who], method, body: method === 'PATCH' ? col : undefined, headers: prefer }); assert(!r.ok || (Array.isArray(r.json) && r.json.length === 0), `${method} worked: ${r.status}`); }
    denied(await call(`/rest/v1/${table}`, { token: P[who], method: 'POST', body: { ...col, ...(table === 'plan_drafts' ? { target: 'x' } : {}), ...(table === 'exercises' ? { id: 'HACK', muscle_group: 'Peito' } : {}) } }), 'insert');
  });
}

// ---------- what each person may call. Every function must be listed here too.
const body = { create_student: { d: person('Xis Ypsilon', 'xis.y') }, update_student: { p_id: S1.id, d: person('Aluna Um', '') }, set_student_active: { p_id: S1.id, p_active: true }, create_teacher: { p_name: 'Xis', p_username: 'xis' }, set_teacher_active: { p_id: T1.id, p_active: true },
  reset_password: { p_id: S2.id }, set_gym_contact: { p_whatsapp: '11900000000' }, send_plan: { p_student: S1.id, p_days: D(), p_seen: -1 }, save_template: { p_id: null, p_name: 'Z', p_note: null, p_days: D(), p_rev: null }, set_template_deleted: { p_id: tpl.id, p_deleted: false },
  export_student: { p_id: S1.id }, erase_student: { p_id: S1.id, p_username: 'aluna.um' }, set_my_figure: { p_figure: 'homem' }, change_my_password: { p_current: 'errada!', p_new: 'girassol77' }, save_session: { p_id: randomUUID(), p_day: a1.plan.days[0].id, p_started: new Date().toISOString(), p_finished: null, p_sets: {}, p_weights: {}, p_feel: null }, my_app: {}, gym_contact: {} };
const NO = { staff: ['out', 'student', 'other', 'paused', 'exTeacher'], owner: ['out', 'student', 'other', 'paused', 'exTeacher', 'teacher'], student: ['out', 'paused', 'teacher', 'exTeacher', 'owner'] };
const CALL = { create_student: NO.staff, update_student: NO.staff, set_student_active: NO.staff, reset_password: NO.staff, send_plan: NO.staff, save_template: NO.staff, set_template_deleted: NO.staff,
  create_teacher: NO.owner, set_teacher_active: NO.owner, set_gym_contact: NO.owner, export_student: NO.owner, erase_student: NO.owner, set_my_figure: NO.student, save_session: [...NO.student, 'other'], change_my_password: ['out', 'paused', 'exTeacher'], my_app: ['out'], gym_contact: [] };
const fns = sql(`select distinct proname from pg_proc where pronamespace='public'::regnamespace order by 1`).split('\n');
await t('every function is covered', () => assert.deepEqual(fns, Object.keys(CALL).sort()));
for (const [fn, no] of Object.entries(CALL)) for (const who of no) await t(`${who} can't ${fn}`, async () => { const r = await rpc(fn, P[who], body[fn]); denied(r, fn); assert.equal(r.json?.code, '42501', `refused for another reason: ${JSON.stringify(r.json)}`); });

// ---------- inside the database
await t('row security is on everywhere', () => assert.equal(sql(`select count(*) from pg_class where relkind='r' and relnamespace in ('public'::regnamespace,'app'::regnamespace) and not relrowsecurity`), '0'));
await t('logged out can touch nothing', () => assert.equal(sql(`select string_agg(c.relname,',') from pg_class c, unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE']) p where c.relnamespace='public'::regnamespace and c.relkind in ('r','v') and has_table_privilege('anon',c.oid,p)`), ''));
await t('logged out can call one function', () => assert.equal(sql(`select string_agg(proname,',') from pg_proc p where pronamespace in ('public'::regnamespace,'app'::regnamespace) and has_function_privilege('anon',p.oid,'execute')`), 'gym_contact'));
await t('no function trusts the search path', () => assert.equal(sql(`select coalesce(string_agg(proname,','),'') from pg_proc p where pronamespace in ('public'::regnamespace,'app'::regnamespace) and not coalesce(proconfig::text,'') like '%search_path=%'`), ''));
await t('helper functions are not on the internet', async () => { for (const f of ['new_account', 'first_password', 'write_days']) denied(await rpc(f, P.owner, {}), f); denied(await call('/rest/v1/password_attempts', { token: P.owner, headers: { 'accept-profile': 'app' } }).then((r) => ({ ...r, status: r.status === 406 ? 404 : r.status })), 'app schema'); });
await t('truncate and references are not granted', () => assert.equal(sql(`select coalesce(string_agg(distinct c.relname,','),'') from pg_class c, unnest(array['TRUNCATE','REFERENCES','TRIGGER']) p where c.relnamespace='public'::regnamespace and c.relkind='r' and has_table_privilege('authenticated',c.oid,p)`), ''));

// ---------- login and passwords
await t('nobody can sign up', async () => { denied(await call('/auth/v1/signup', { method: 'POST', body: { email: 'x@y.com', password: 'abcdef123' } }).then((r) => ({ ...r, status: r.status === 422 ? 403 : r.status })), 'signup'); denied(await call('/auth/v1/signup', { method: 'POST', body: {} }).then((r) => ({ ...r, status: r.status === 422 ? 403 : r.status })), 'anonymous'); });
await t('wrong user and wrong password look the same', async () => { const a = await login('aluna.um', 'nao'), b = await login('ninguem.aqui', 'nao'); assert.equal(a.status, b.status); assert.deepEqual([a.json.error_code, a.json.msg], [b.json.error_code, b.json.msg]); });
await t("can't skip the password rules through Supabase", async () => { for (const b of [{ password: 'nova12345' }, { email: 'a@b.com' }, { phone: '5511900000000' }]) for (const who of ['student', 'teacher', 'owner']) assert(!(await call('/auth/v1/user', { token: P[who], method: 'PUT', body: b })).ok, `${who} ${JSON.stringify(b)}`); assert((await login('aluna.um', S1.password)).ok); });
await t('becoming staff through own details does nothing', async () => { await call('/auth/v1/user', { token: P.student, method: 'PUT', body: { data: { role: 'owner' } } }); denied(await rpc('create_student', P.student, body.create_student), 'create'); });
await t('teacher resets students, not staff', async () => { for (const id of [T2.id, T1.id, sql(`select id from public.profiles where role='owner'`)]) denied(await rpc('reset_password', P.teacher, { p_id: id }), 'reset'); });
await t('owner is not reset or deactivated from the app', async () => { const id = sql(`select id from public.profiles where role='owner'`); denied(await rpc('reset_password', P.owner, { p_id: id }), 'reset'); assert(!(await rpc('set_teacher_active', P.owner, { p_id: id, p_active: false })).ok); assert(!(await rpc('set_student_active', P.teacher, { p_id: T1.id, p_active: false })).ok); });
await t('first password can be replaced without typing it, once', async () => {
  const pw = (c, x) => rpc('change_my_password', P.student, { p_current: c, p_new: x }).then((r) => r.json);
  for (const [p, a] of [['abc', 'curta'], ['123456', 'facil'], ['aluna.um', 'facil'], ['777777', 'facil']]) assert.equal(await pw(null, p), a);
  assert.equal(await pw(null, 'girassol'), 'ok'); assert.equal((await app(P.student)).me.temp_password, false);
  assert.equal(await pw(null, 'girassol2'), 'errada'); assert.equal(await pw('girassol', 'violeta22'), 'ok'); assert((await login('aluna.um', 'violeta22')).ok); assert(!(await login('aluna.um', 'girassol')).ok);
  for (let i = 0; i < 5; i++) assert.equal(await pw('chute' + i, 'violeta33'), 'errada'); assert.equal(await pw('violeta22', 'violeta33'), 'espere', 'guessing must be slowed down');
  assert((await rpc('my_app', P.student)).ok, 'stays logged in');
});
await t('teacher always types the current password, 8 or more', async () => { const pw = (c, x) => rpc('change_my_password', P.teacher, { p_current: c, p_new: x }).then((r) => r.json); assert.equal(await pw(null, 'girassol99'), 'errada'); assert.equal(await pw(T1.password, 'abc1234'), 'curta'); });
await t('a reset ends old sessions and brings the banner back', async () => { const l = await login('aluna.dois', S2.password); const r = await rpc('reset_password', P.teacher, { p_id: S2.id }); assert(r.ok); assert(!(await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: l.json.refresh_token } })).ok); assert(!(await login('aluna.dois', S2.password)).ok); P.other = await tok('aluna.dois', r.json.password); assert.equal((await app(P.other)).me.temp_password, true); });
await t('a reset locks out the old phone at once', async () => {
  const s = await mk('create_student', P.teacher, { d: person('Celular Antigo', 'celular.antigo') }), old = await tok('celular.antigo', s.password);
  await mk('send_plan', P.teacher, { p_student: s.id, p_days: D(), p_seen: null }); assert((await app(old)).plan);
  const n = (await rpc('reset_password', P.teacher, { p_id: s.id })).json;
  assert.notEqual((await rpc('change_my_password', old, { p_current: null, p_new: 'tomei-conta' })).json, 'ok', 'old phone took the account over');
  assert.equal((await rpc('my_app', old)).json.me, null); assert.equal((await call('/rest/v1/workout_plans?select=*', { token: old })).json.length, 0);
  assert((await login('celular.antigo', n.password)).ok); sql(`delete from auth.users where id='${s.id}'`);
});
await t('a password change closes the other devices at once', async () => {
  const x = await mk('create_teacher', P.owner, { p_name: 'Duas Telas', p_username: 'duas.telas' }), a = await tok('duas.telas', x.password), b = await tok('duas.telas', x.password);
  assert((await call('/rest/v1/student_details?select=*', { token: b })).json.length > 0);
  assert.equal((await rpc('change_my_password', a, { p_current: x.password, p_new: 'violeta-22' })).json, 'ok');
  assert.equal((await call('/rest/v1/student_details?select=*', { token: b })).json.length, 0, 'other device still reads health notes'); denied(await rpc('create_student', b, body.create_student), 'old device');
  assert((await call('/rest/v1/student_details?select=*', { token: a })).json.length > 0, 'this device goes on'); sql(`delete from auth.users where id='${x.id}'`);
});
await t('logging out ends the login on the server too', async () => { const x = await tok('aluna.um', 'violeta22'); assert((await call('/auth/v1/logout?scope=local', { token: x, method: 'POST' })).ok); assert.equal((await rpc('my_app', x)).json.me, null); });
await t('first passwords vary', () => { const p = sql(`select app.first_password() from generate_series(1,300)`).split('\n'); assert(new Set(p).size > 298); assert(p.every((x) => /^[a-z]+\d{4}$/.test(x) && x.length >= 8)); });

// ---------- people
await t('paused student only sees name and status', async () => { const l = await login('aluna.pausada', S3.password); assert(l.ok); const a = await app(l.json.access_token); assert.equal(a.me.active, false); assert.equal(a.plan, null); assert.deepEqual([a.sessions, a.open, a.weights], [[], [], {}]); });
await t('paused student comes back with everything', async () => { await mk('set_student_active', P.teacher, { p_id: S3.id, p_active: true }); const a = await app(P.paused); assert.equal(a.plan.days.length, 2); assert.equal(a.open.length, 1); });
await t('removed teacher is out at once', async () => { assert(!(await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: 'x' } })).ok); assert.equal((await call('/rest/v1/student_details?select=*', { token: P.exTeacher })).json.length, 0); });
await t('students never see the health note', async () => assert(!JSON.stringify([await app(P.student), (await call('/rest/v1/profiles?select=*,student_details(*)', { token: P.student })).json]).includes('NOTA-SECRETA')));
await t('health note needs consent', async () => { const r = await rpc('create_student', P.teacher, { d: person('Sem Aviso', 'sem.aviso', { health_note: 'x' }) }); assert(!r.ok); assert.equal(sql(`select count(*) from public.profiles where username='sem.aviso'`), '0'); });
await t('usernames are unique and plain', async () => { for (const u of ['aluna.um', 'Aluna.Um', 'a b', "x'--", 'á.b', '.x', 'ab']) assert(!(await rpc('create_student', P.teacher, { d: person('Nome Teste', u) })).ok, u); });
await t('a student can be erased only when paused and confirmed', async () => { const s = await mk('create_student', P.teacher, { d: person('Vai Embora', 'vai.embora') }); assert(!(await rpc('erase_student', P.owner, { p_id: s.id, p_username: 'vai.embora' })).ok); await mk('set_student_active', P.owner, { p_id: s.id, p_active: false }); assert(!(await rpc('erase_student', P.owner, { p_id: s.id, p_username: 'outro' })).ok); assert((await mk('export_student', P.owner, { p_id: s.id })).cadastro); assert((await rpc('erase_student', P.owner, { p_id: s.id, p_username: 'vai.embora' })).ok); assert(!(await login('vai.embora', s.password)).ok); });

// ---------- plans
await t('two teachers at once: the second is warned and nothing is lost', async () => { const r = await rpc('send_plan', P.owner, { p_student: S1.id, p_days: D(), p_seen: null }); assert.equal(r.status, 409, JSON.stringify(r.json)); assert.equal((await app(P.student)).plan.id, plan1); });
await t('a bad plan changes nothing', async () => { for (const d of [[], [{ label: 'A', items: [] }], [{ label: 'A', items: [item('NAOEXISTE')] }], [{ label: 'A', items: [item(ex[0], { sets: 0 })] }], [{ label: 'A', items: [item(ex[0], { reps_min: 12, reps_max: 10 })] }], [{ label: 'A', items: [item(ex[0], { kind: 'x' })] }], null]) assert(!(await rpc('send_plan', P.teacher, { p_student: S1.id, p_days: d, p_seen: plan1 })).ok, JSON.stringify(d)); assert.equal((await app(P.student)).plan.id, plan1); });
await t('sending again keeps the old plan, workouts and weights', async () => { const id = await mk('send_plan', P.teacher, { p_student: S1.id, p_days: D('nova'), p_seen: plan1 }); const a = await app(P.student); assert.equal(a.plan.id, id); assert.equal(a.plan.days[0].items[0].tip, 'nova'); assert.equal(a.weights[ex[0]].length, 1); assert.equal(a.open.length, 1); assert.equal(sql(`select count(*) from public.workout_plans where student_id='${S1.id}'`), '2'); assert.equal((await call('/rest/v1/plan_drafts?select=*', { token: P.teacher })).json.length, 0); });
await t('templates: unique name, warning on conflict, undo delete, default protected', async () => { assert.equal((await rpc('save_template', P.owner, { p_id: null, p_name: ' modelo teste ', p_note: null, p_days: D(), p_rev: null })).json.code, '23505'); assert.equal((await rpc('save_template', P.owner, { p_id: tpl.id, p_name: 'Outro', p_note: null, p_days: D(), p_rev: 7 })).status, 409); await mk('set_template_deleted', P.owner, { p_id: tpl.id, p_deleted: true }); await mk('set_template_deleted', P.owner, { p_id: tpl.id, p_deleted: false }); sql(`update public.workout_plans set is_default=true where id=${tpl.id}`); assert(!(await rpc('set_template_deleted', P.teacher, { p_id: tpl.id, p_deleted: true })).ok); });
await t("a template can't be sent through as a student's workout", async () => { const day = sql(`select id from public.workout_days where plan_id=${tpl.id} limit 1`); denied(await rpc('save_session', P.student, { ...body.save_session, p_day: +day }), 'session on template'); });

// ---------- workouts
const S = (x) => rpc('save_session', P.student, { p_id: w1.id, p_day: w1.day.id, p_started: new Date().toISOString(), p_finished: null, p_sets: {}, p_weights: {}, p_feel: null, ...x });
await t('sent twice is one workout, and sets are never lost', async () => { const it = w1.day.items; assert((await S({ p_sets: { [it[0].id]: 1, [it[1].id]: 99, 123456: 3 } })).ok); assert.deepEqual(JSON.parse(sql(`select sets_done from public.workout_sessions where id='${w1.id}'`)), { [it[0].id]: 2, [it[1].id]: 3 }); assert.equal(sql(`select count(*) from public.workout_sessions where student_id='${S1.id}'`), '1'); });
await t("can't take over another student's workout", async () => { denied(await S({ p_id: w2.id }), 'takeover'); denied(await S({ p_day: w2.day.id, p_id: randomUUID() }), 'other plan'); });
await t('strange dates and values are refused or ignored', async () => { for (const d of ['2020-01-01T00:00:00Z', '2099-01-01T00:00:00Z']) assert(!(await S({ p_id: randomUUID(), p_started: d })).ok); assert((await S({ p_sets: { [w1.day.items[0].id]: '-5' }, p_weights: { [ex[0]]: '9999', [ex[3]]: 10 } })).ok); assert.equal(sql(`select count(*) from public.load_logs where session_id='${w1.id}'`), '1'); });
await t('a phone clock hours ahead still saves, as now', async () => { const id = randomUUID(), h = new Date(Date.now() + 5 * 36e5).toISOString(); assert((await S({ p_id: id, p_started: h, p_finished: h })).ok); assert.equal(sql(`select started_at <= now() and finished_at >= started_at from public.workout_sessions where id='${id}'`), 't'); sql(`delete from public.workout_sessions where id='${id}'`); });
await t('finishing counts once, and stays finished', async () => { const now = new Date().toISOString(); assert((await S({ p_finished: now, p_feel: 'Bom' })).ok); assert((await S({})).ok); const a = await app(P.student); assert.equal(a.sessions.length, 1); assert.equal(a.open.length, 0); });
await t('a half-done workout counts from the next day; an empty one never', async () => { const [x, y] = [randomUUID(), randomUUID()]; const d = (await app(P.other)).plan.days[0]; const y0 = new Date(Date.now() - 864e5).toISOString(); for (const [id, sets] of [[x, { [d.items[0].id]: 1 }], [y, {}]]) assert((await rpc('save_session', P.other, { p_id: id, p_day: d.id, p_started: y0, p_finished: null, p_sets: sets, p_weights: {}, p_feel: null })).ok); assert.deepEqual((await app(P.other)).sessions.map((s) => s.id), [x]); });
await t('no more than 20 workouts a day', async () => { const d = (await app(P.other)).plan.days[0]; const rs = []; for (let i = 0; i < 21; i++) rs.push(await rpc('save_session', P.other, { ...body.save_session, p_id: randomUUID(), p_day: d.id })); assert(!rs.at(-1).ok); });
await t('the gym number shows without login, and nothing else does', async () => { assert.equal((await rpc('gym_contact')).json, '11900000000'); assert(w3.r.ok); });

console.log(fails.length ? `FAILED ${fails.length}\n- ${fails.join('\n- ')}` : 'all passed', `(${n} passed)`);
process.exit(fails.length ? 1 : 0);
