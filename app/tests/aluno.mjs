// The whole student path, in a browser. Run: npm run test:telas (needs `npx supabase start`).
import assert from 'node:assert/strict';
import { item, login, reset, rpc, sql } from '../../supabase/tests/lib.mjs';
import { open, person, steps } from './lib.mjs';

const o = reset(), owner = (await login(o.username, o.password)).json.access_token;
const make = async (name, username, sex) => (await rpc('create_student', owner, { d: { name, username, sex, birth_date: '1958-03-02', phone: '11900000000' } })).json;
const ids = (g, w = true) => sql(`select id from public.exercises where muscle_group='${g}' and has_media and uses_weight=${w} order by id limit 2`).split('\n');
const [quad, peito, abd] = [ids('Quadríceps'), ids('Peito'), ids('Abdominal', false)];
const name = (id) => sql(`select name from public.exercises where id='${id}'`);
const DAYS = [{ label: 'A', name: 'Pernas e peito', items: [item(quad[0], { sets: 2, rest_s: 60, tip: 'Banco na posição 3.' }), item(peito[0], { sets: 1, rest_s: 0, technique: 'Drop set' }), item(abd[0], { sets: 1, kind: 'tempo', seconds: 30, rest_s: 0 })] }, { label: 'B', name: '', items: [item(quad[1], { sets: 3, kind: 'falha' })] }];
const ana = await make('Ana Teste', 'ana.teste', 'mulher'), beto = await make('Beto Teste', 'beto.teste', 'homem');
const plan = (await rpc('send_plan', owner, { p_student: ana.id, p_days: DAYS, p_seen: null })).json;
assert(Number.isInteger(plan), JSON.stringify(plan));
const { base, browser, close } = await open(5181), { ctx, page: p, problems } = await person(browser), { t, end } = steps();
const see = (x) => p.getByText(x, { exact: false }).first().waitFor(), tap = async (x, exact = false) => { await p.waitForTimeout(470); /* the app ignores faster double taps */ await p.getByRole('button', { name: x, exact }).first().click(); };
const shot = async (n) => { if (process.env.SHOTS) { await p.waitForTimeout(450); await p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }); } };
const rows = (q) => sql(q), wait = async (f, what) => { for (let i = 0; i < 40; i++) { if (await f()) return; await p.waitForTimeout(100); } assert.fail(what); };
const enter = async (u, pw) => { await p.fill('#sf-user', u); await p.fill('#sf-pass', pw); await p.press('#sf-pass', 'Enter'); };

try {
  await p.goto(base);
  await t('wrong password: kind and vague', async () => { await enter('ana.teste', 'errada'); await see('Usuário ou senha não conferem'); await shot('01-login'); }, p);
  await t('forgot password opens the gym on WhatsApp', async () => { await tap('Esqueci minha senha'); assert.match(await p.getByRole('link', { name: /WhatsApp/ }).getAttribute('href'), /^https:\/\/wa\.me\/5511900000000\?text=/); }, p);
  await t('first login asks for an own password, and can wait', async () => { await enter('Ana Teste', ana.password); await see('Crie a sua senha'); await shot('02-senha'); await tap('Agora não'); await see('Você ainda usa a senha da recepção'); await see('Treino A'); await shot('03-hoje'); }, p);
  await t('weak password is refused with a reason', async () => { await tap('Criar minha senha'); await p.fill('#sf-np', '123456'); await p.locator('form button[type=submit]').click(); await see('fácil de adivinhar'); }, p);
  await t('good password removes the yellow notice', async () => { await p.fill('#sf-np', 'girassol'); await p.locator('form button[type=submit]').click(); await see('Começar treino'); assert.equal(await p.getByText('Você ainda usa a senha').count(), 0); assert((await login('ana.teste', 'girassol')).ok); }, p);
  await t('exercise screen shows picture, tip and weight', async () => { await tap('Começar treino'); await see(name(quad[0])); await see('Banco na posição 3.'); await p.waitForFunction(() => [...document.images].some((i) => i.naturalWidth > 300)); await tap(/Aumentar|Mais|\+/); await shot('04-exercicio');
    const plus = await p.getByRole('button', { name: /Aumentar|Mais|\+/ }).first().boundingBox(); await p.mouse.move(plus.x + 20, plus.y + 20); await p.mouse.down(); await p.waitForTimeout(1100); await p.mouse.up(); const fast = +(await p.evaluate(() => /(\d+)\s*kg/.exec(document.body.innerText)[1])); assert(fast >= 5, `holding + reached ${fast}`);
    for (let i = fast; i > 1; i--) await p.getByRole('button', { name: /Diminuir|Menos|−/ }).first().click(); }, p);
  await t('swapping: the exercise goes later, nothing is asked', async () => { await tap('Trocar'); await see(name(peito[0])); await p.getByRole('button', { name: new RegExp(name(peito[0]).slice(0, 10).replace(/[()+]/g, '.')) }).first().click(); await see('Drop set'); await tap('Trocar'); await p.getByRole('button', { name: new RegExp(name(quad[0]).slice(0, 10).replace(/[()+]/g, '.')) }).first().click(); await see('Banco na posição 3.'); }, p);
  await t('ending with nothing done is explained, and does not count', async () => { await tap('Terminar treino', true); await see('este treino não vai contar'); await tap('Sim, terminar o treino'); await see('0 treinos em'); assert.equal(rows('select count(*) from public.workout_sessions'), '0'); await tap('Começar treino'); await tap(/Aumentar|Mais|\+/); }, p);
  await t('a set is saved at once, then rest counts down', async () => { await tap('Terminei a 1ª série'); await see('2ª série de'); await wait(() => rows(`select sets_total from public.workout_sessions`) === '1', 'not saved'); await shot('05-descanso'); }, p);
  await t('closing the app in the middle loses nothing', async () => { await p.reload(); await see('Continuar treino'); await tap('Continuar treino'); await see('Terminei a 2ª série'); }, p);
  await t('goes on from another phone, small and with big letters', async () => {
    const two = await person(browser, { width: 320, height: 568 }), q = two.page; await q.goto(base); await q.evaluate(() => localStorage.setItem('treino-aluno:aparencia', JSON.stringify({ theme: 'claro', size: 'grande' }))); await q.reload(); await q.fill('#sf-user', 'ana.teste'); await q.fill('#sf-pass', 'girassol'); await q.press('#sf-pass', 'Enter');
    await q.getByRole('button', { name: 'Continuar treino' }).click(); await q.getByRole('button', { name: 'Terminei a 2ª série' }).waitFor(); await q.waitForTimeout(400); if (process.env.SHOTS) await q.screenshot({ path: `${process.env.SHOTS}/13-pequeno.png` });
    assert(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); const b = await q.getByRole('button', { name: 'Terminei a 2ª série' }).boundingBox(); assert(b.y + b.height <= 568 && b.height < 80, `main button at ${JSON.stringify(b)}`); const [h, sw, en] = await Promise.all([q.locator('.titulo h1').boundingBox(), q.getByRole('button', { name: 'Trocar' }).boundingBox(), q.getByRole('button', { name: 'Terminar treino' }).first().boundingBox()]); assert(sw.x >= h.x + h.width || sw.y >= h.y + h.height, 'name under "Trocar"'); assert(en.height <= 50 && en.x + en.width <= 320, 'top button wraps');
    assert.deepEqual(two.problems, []); await two.ctx.close();
  }, p);
  await t('without internet the workout goes on, and is sent later', async () => {
    await ctx.setOffline(true); await tap('Terminei a 2ª série'); await see(name(peito[0])); await tap('Já descansei'); await see('Drop set'); await p.waitForTimeout(500); await tap('Terminei a 1ª série'); await see(name(abd[0])); await see('2 de 3');
    assert.equal(rows(`select sets_total from public.workout_sessions`), '1'); await ctx.setOffline(false); await wait(() => rows(`select sets_total from public.workout_sessions`) === '3', 'not sent after coming back');
  }, p);
  await t('the last set finishes the workout, with worked muscles', async () => { await p.waitForTimeout(500); await p.getByRole('button', { name: 'Terminar treino', exact: true }).last().click(); await see('Treino concluído'); await see('Peito'); await shot('06-fim'); await tap('Bom', true); await wait(() => rows(`select sets_total||coalesce(feel,'')||(finished_at is not null) from public.workout_sessions`) === '4Bomtrue', 'finish not saved'); assert.equal(rows(`select count(*) from public.workout_sessions`), '1'); assert.equal(rows(`select weight_kg from public.load_logs where exercise_id='${quad[0]}'`), '1.0'); }, p);
  await t('home moves on to the next workout and counts the month', async () => { await tap('Voltar ao início'); await see('Treino B'); await see('1 treino em'); assert.match(await p.getByRole('link', { name: /Dúvida/ }).getAttribute('href'), /^https:\/\/wa\.me\/55/); }, p);
  await t('attendance marks today', async () => { await tap(/Frequência/); await see('1 treino'); await shot('07-frequencia'); }, p);
  await t('my workouts: details with the weight chart', async () => { await tap('Meus treinos'); const menu = await p.getByRole('button', { name: 'Frequência' }).boundingBox(); assert(menu.y > 700, 'menu must stay at the bottom'); await p.getByRole('tab', { name: 'A' }).click(); await p.getByRole('button', { name: new RegExp(name(quad[0]).slice(0, 12).replace(/[()+]/g, '.')) }).first().click(); await p.locator('svg[aria-label^="Peso por data"],[aria-label^="Peso por data"]').first().waitFor(); await shot('08-detalhe'); }, p);
  await t('phone back button goes back, not out', async () => { await p.goBack(); await see('Treino A'); await p.goBack(); await see('Hoje é'); }, p);
  await t('settings: dark, big letters and body stay after reopening', async () => { await p.getByRole('button', { name: /Ajustes/ }).click(); await tap('Escuro'); await tap('Grande'); await tap('Homem', true); await wait(() => rows(`select figure from public.profiles where username='ana.teste'`) === 'homem', 'figure not saved'); await shot('09-ajustes'); await p.reload(); await p.locator('.sf.escuro.grande').waitFor(); }, p);
  await t('changing the password asks for the current one', async () => { await p.getByRole('button', { name: /Ajustes/ }).click(); await tap(/Mudar minha senha/); await p.fill('#sf-cp', 'chute'); await p.fill('#sf-np', 'violeta22'); await p.locator('form button[type=submit]').click(); await see('A senha atual não está certa'); await p.fill('#sf-cp', 'girassol'); await p.locator('form button[type=submit]').click(); await wait(async () => (await login('ana.teste', 'violeta22')).ok, 'not changed'); }, p);
  await t('a new plan in the middle of a workout waits for the end', async () => { await p.goto(base); await tap('Começar treino'); await tap('Terminei a 1ª série'); await rpc('send_plan', owner, { p_student: ana.id, p_days: [{ ...DAYS[0], label: 'A', name: 'Ficha nova' }], p_seen: plan }); await p.reload(); await tap('Continuar treino'); await see(name(quad[1])); await tap('Terminar treino', true); await shot('10-terminar'); await tap('Sim, terminar o treino'); await see('Bom treino'); await tap('Voltar ao início'); await p.reload(); await see('Ficha nova'); }, p);
  await t('opens without signal, with pictures', async () => {
    await p.goto(base); await p.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise((ok) => (navigator.serviceWorker.controller ? ok() : navigator.serviceWorker.addEventListener('controllerchange', ok))))); await p.reload(); await see('Hoje é'); await p.waitForTimeout(400);
    await ctx.setOffline(true); await p.reload(); await see('Hoje é'); await p.waitForFunction(() => document.images.length > 0 && [...document.images].some((i) => i.naturalWidth > 0));
    const kept = await p.evaluate(async () => { const out = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) out.push(new URL(r.url).pathname); return out; });
    assert(kept.length && kept.every((x) => x === '/treino/' || /^\/treino\/(assets|media)\//.test(x)), kept.join()); assert(!kept.some((x) => /professor/.test(x))); await ctx.setOffline(false);
  }, p);
  await t('finished offline, app closed: it is sent on opening, with no tap', async () => {
    await p.goto(base); await tap(/Começar treino|Continuar treino/); await ctx.setOffline(true); await tap('Terminei todas as séries'); await p.waitForTimeout(300); const n = +rows('select sum(sets_total) from public.workout_sessions'); await p.goto('about:blank'); await ctx.setOffline(false);
    await p.goto(base); await see('Hoje é'); await wait(() => +rows('select sum(sets_total) from public.workout_sessions') > n, 'not sent on opening');
  }, p);
  await t('paused with something unsent: it waits, and goes when access is back', async () => {
    await tap(/Começar treino|Continuar treino/); await ctx.setOffline(true); await tap(/^Terminei a \d/); await p.waitForTimeout(300); await p.goto('about:blank'); await ctx.setOffline(false);
    const n = +rows('select sum(sets_total) from public.workout_sessions'); await rpc('set_student_active', owner, { p_id: ana.id, p_active: false }); await p.goto(base); await see('Seu acesso está pausado'); for (let i = 0; i < 6; i++) { await p.reload(); await see('Seu acesso está pausado'); }
    await rpc('set_student_active', owner, { p_id: ana.id, p_active: true }); await p.reload(); await see('Hoje é'); await wait(() => +rows('select sum(sets_total) from public.workout_sessions') > n, 'lost while paused');
  }, p);
  await t('logging out leaves nothing on the phone', async () => { await p.getByRole('button', { name: /Ajustes/ }).click(); await tap('Sair da conta'); await tap('Toque de novo para sair'); await see('Entre para ver seu treino'); const left = await p.evaluate(() => JSON.stringify([localStorage, sessionStorage])); assert(!/Ana|ana\.teste|access_token|Ficha/.test(left), left.slice(0, 300)); }, p);
  await t('student without a plan sees a kind message', async () => { await enter('beto.teste', beto.password); await tap('Agora não'); await see('Seu treino está quase pronto'); await shot('11-semficha'); }, p);
  await t('paused in the middle: the app closes kindly', async () => { await rpc('set_student_active', owner, { p_id: beto.id, p_active: false }); await p.reload(); await see('Seu acesso está pausado'); await shot('12-pausado'); }, p);
  await t('"stay connected" off leaves nothing after closing', async () => { await tap('Entrar com outro usuário'); await see('Entre para ver'); await tap('Continuar conectado'); await enter('ana.teste', 'violeta22'); await see('Hoje é'); assert(!(await p.evaluate(() => JSON.stringify(localStorage))).includes('access_token')); }, p);
  await t('teacher account is sent to the panel', async () => { await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await p.goto(base); await enter(o.username, o.password); await see('Entre pelo painel'); }, p);
  await t('nothing scrolls sideways', async () => assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true), p);
  await t('no script errors and nothing blocked', () => assert.equal(problems.join(' | ').slice(0, 300), ''));
} finally { await close(); }
end();
