// What the teacher panel does. The screens are in telas.tsx, the data in dados.ts.
import { Component } from 'preact';
import { ApiError, plain, whatsapp } from '../comum/api';
import { count, dm, gymDay, MONTHS, timeShort, type Kind } from '../comum/treino';
import { ageOf, ALL_GROUPS, api, clone, dateMask, freeUser, GROUPS, groupName, loadData, loadExercises, moving, nameError, newUid, phoneMask, same, small, spread, toDb, totals,
  type Data, type Dia, type Draft, type Ex, type It, type Me, type Model, type Person, type Plan } from './dados';
import * as T from './telas';

type Screen = 'carregando' | 'semrede' | 'login' | 'alunos' | 'modelos' | 'ficha' | 'novo' | 'progresso' | 'dados' | 'exercicios' | 'exercicio' | 'academia' | 'conta';
interface Form { name: string; sex: string; dob: string; phone: string; goal: string; note: string; ok: boolean; user: string; errs: Record<string, string> }
interface XForm { n: string; g: string; load: boolean; hidden: boolean; err: string }
interface Cred { name: string; user: string; pass: string; phone: string; kind: 'novo' | 'senha' | 'prof' | 'profsenha'; sid?: string }
interface Sess { id: string; day: string; label: string; name: string; sets_done: Record<string, number>; items_total: number; feel: string | null }
interface Load { exercise_id: string; weight_kg: number; logged_at: string }
interface S {
  screen: Screen; prev: Screen | null; d: Data | null; ex: Record<string, Ex>; busy: boolean; user: string; pass: string; loginErr: string; stay: boolean; warn: string;
  q: string; filter: string; mode: 'aluno' | 'modelo'; mid: number | null; sid: string | null; plan: Plan; hist: Plan[]; mname: string; mdesc: string; nameErr: string; day: number; dayDir: string;
  picking: boolean; pq: string; pg: string; flash: Record<string, number>; newUid: number | null; openUid: number | null; tipUid: number | null; tipText: string; tipNew: number | null; copyOpen: boolean; toast: string; toastUndo: boolean;
  deleted: Model | null; saOpen: boolean; saName: string; saErr: string; msg: string; cred: Cred | null; copied: boolean; ask: string | null; fd: Record<string, Form>; loadOpen: string | null; prog: { sid: string; ses: Sess[]; loads: Load[] } | null;
  xq: string; xg: string; xid: string | null; xd: Record<string, XForm>; tAdd: boolean; tName: string; tPhone: string; tErr: string; gd: { tel: string; err: boolean } | null; ac: { a: string; b: string; show: boolean; err: string };
}
export type V = ReturnType<App['vals']>;
const EMPTY = (): Plan => ({ days: [{ L: 'A', name: '', items: [] }] });
const LETTERS = 'ABCDE', IDLE = 60 * 60 * 1000, SHOWN = 60;
const filled = (p: Plan) => p.days.some((d) => d.items.length > 0);
const val = (e: Event) => (e.target as HTMLInputElement).value;
const NOBODY: Person = { id: '', role: 'student', user: '', name: '', sex: '', active: true, dob: '', phone: '', goal: '', note: '', since: '2026-01-01' };

/** In the order they sit on the page: a list of modules comes out in alphabetical order. */
const SCREENS = [T.Topo, T.Alunos, T.Modelos, T.Ficha, T.NovoAluno, T.AlunoProgressoEDados, T.Exercicios, T.EditarExercicio, T.Academia, T.MinhaConta, T.AvisoEAcessoCriado];

export class App extends Component<object, S> {
  state: S = {
    screen: 'carregando', prev: null, d: null, ex: {}, busy: false, user: '', pass: '', loginErr: '', stay: false, warn: '', q: '', filter: 'todos', mode: 'aluno', mid: null, sid: null, plan: EMPTY(), hist: [], mname: '', mdesc: '', nameErr: '', day: 0, dayDir: '',
    picking: false, pq: '', pg: 'Todos', flash: {}, newUid: null, openUid: null, tipUid: null, tipText: '', tipNew: null, copyOpen: false, toast: '', toastUndo: false, deleted: null, saOpen: false, saName: '', saErr: '', msg: '', cred: null, copied: false, ask: null,
    fd: {}, loadOpen: null, prog: null, xq: '', xg: 'Todos', xid: null, xd: {}, tAdd: false, tName: '', tPhone: '', tErr: '', gd: null, ac: { a: '', b: '', show: false, err: '' },
  };
  private toastT = 0; private msgT = 0; private draftT = 0; private want = false; private wantCred = false; private seen = Date.now(); private sending: Promise<void> = Promise.resolve();
  private focus = (el: HTMLElement | null) => { if (el && this.want) { this.want = false; el.focus({ preventScroll: true }); } };
  private credFocus = (el: HTMLElement | null) => { if (el && this.wantCred) { this.wantCred = false; el.focus({ preventScroll: true }); } };

  componentDidMount() {
    for (const e of ['pointerdown', 'keydown'] as const) addEventListener(e, () => { this.seen = Date.now(); }, { passive: true });
    addEventListener('online', () => { if (this.state.d) this.sendDrafts(); });
    addEventListener('beforeunload', (e) => { if (this.unsaved.size) e.preventDefault(); });
    // The reception computer is shared: after an hour without use the panel closes itself. Drafts are already saved.
    setInterval(() => { if (this.state.d && Date.now() - this.seen > IDLE) void this.leaveAccount('Saímos por segurança, depois de 1 hora sem uso.'); }, 30000);
    if (api.hasLogin()) void this.start(); else this.setState({ screen: 'login' });
  }
  componentWillUnmount() { clearTimeout(this.toastT); clearTimeout(this.msgT); clearTimeout(this.draftT); }

  // ---------------------------------------------------------------- access
  async start() {
    try {
      const a = await api.rpc<{ me: Me | null; whatsapp: string | null }>('my_app');
      const no = !a.me ? 'Entre de novo.' : a.me.role === 'student' ? 'Esta conta é de aluno. Entre pelo app dos alunos.' : !a.me.active ? 'Este acesso foi desativado. Fale com o dono da academia.' : '';
      if (no) { await api.logout(); this.setState({ screen: 'login', loginErr: no, d: null }); return; }
      const me = a.me!, [ex, d] = await Promise.all([loadExercises(), loadData(me, a.whatsapp ?? '')]);
      this.setState((s) => ({ d, ex, screen: me.temp_password ? 'conta' : 'alunos', prev: null, pass: '', user: '', loginErr: '', ac: { a: me.temp_password ? s.pass : '', b: '', show: false, err: '' } }));
    } catch (e) {
      if (e instanceof ApiError && e.kind === 'saiu') { await api.logout(); this.setState({ screen: 'login', d: null }); } else this.setState({ screen: 'semrede' });
    }
  }
  submitLogin = async (e: Event) => {
    e.preventDefault();
    const s = this.state;
    if (s.busy) return;
    if (!s.user.trim() || !s.pass) { this.setState({ loginErr: 'Escreva o usuário e a senha.' }); return; }
    this.setState({ busy: true, loginErr: '' });
    const err = await api.login(s.user, s.pass, s.stay);
    if (err) this.setState({ loginErr: err }); else { this.seen = Date.now(); await this.start(); }
    this.setState({ busy: false });
  };
  async leaveAccount(why = '') {
    this.keepDraft(); await this.sending;
    if (this.unsaved.size && !why && !this.sure) { this.sure = true; this.say('Sem internet: há uma ficha que ainda não foi guardada. Toque em "Sair" de novo para sair e perder o que mudou.'); return; }
    this.sure = false; this.unsaved.clear();
    await api.logout();
    location.hash = '';
    this.setState({ screen: 'login', d: null, ex: {}, prog: null, cred: null, fd: {}, user: '', pass: '', loginErr: why, plan: EMPTY(), hist: [], sid: null, mid: null, q: '', msg: '', toast: '', deleted: null });
  }
  async reload(): Promise<Data> { const old = this.state.d!, d = await loadData(old.me, old.gym); this.setState({ d }); return d; }
  /** Runs one change on the server. Never two at once, and every failure says what happened. */
  async run(f: () => Promise<void>, known: Record<string, string> = {}) {
    if (this.state.busy) return;
    this.setState({ busy: true });
    try { await f(); this.setState({ warn: '' }); } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      this.draftSoon(); // what wasn't sent stays kept as a draft
      const gone = e.kind === 'saiu' || (e.kind === 'negado' && !(await api.rpc<{ me: Me | null }>('my_app').catch(() => null))?.me?.active);
      if (gone) { await api.logout(); this.setState({ screen: 'login', d: null, loginErr: 'Entre de novo para continuar.' }); }
      else this.say(known[e.message] ?? known[e.code] ?? (e.kind === 'offline' ? 'Sem internet. Nada foi mudado; tente de novo.' : e.kind === 'negado' ? 'Seu acesso não permite isso.' : 'Não deu certo. Confira os dados e tente de novo.'));
    } finally { this.setState({ busy: false }); }
  }

  // ---------------------------------------------------------------- helpers
  ex = (id: string): Ex => this.state.ex[id] ?? { id, n: 'Exercício', g: 'Cardio', load: false, hidden: false, media: false, key: '' };
  calm() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  toTop() { scrollTo(0, 0); }
  say(msg: string, patch: Partial<S> = {}) { this.setState({ ...patch, msg } as S); clearTimeout(this.msgT); this.msgT = window.setTimeout(() => this.setState({ msg: '' }), 6000); }
  fade() { clearTimeout(this.toastT); this.toastT = window.setTimeout(() => this.setState({ toast: '' }), 6000); }
  key(s: S) { return s.mode === 'modelo' ? `modelo:${s.mid ?? 'novo'}` : `aluno:${s.sid}`; }
  base(s: S): { plan: Plan; mname: string; mdesc: string } {
    if (s.mode === 'aluno') return { plan: { days: s.d?.plans[s.sid ?? '']?.days ?? EMPTY().days }, mname: '', mdesc: '' };
    const m = s.d?.models.find((x) => x.id === s.mid);
    return m ? { plan: { days: m.days }, mname: m.name, mdesc: m.desc } : { plan: EMPTY(), mname: '', mdesc: '' };
  }
  isDirty(s: S) { const b = this.base(s); return !same(s.plan, b.plan) || (s.mode === 'modelo' && (s.mname !== b.mname || s.mdesc !== b.mdesc)); }
  /** A tip typed but not confirmed is never lost: it joins the plan before any other action. */
  withTip(s: S): S {
    if (s.tipUid === null) return s;
    const plan = clone(s.plan); let changed = false;
    for (const d of plan.days) for (const x of d.items) if (x.uid === s.tipUid && x.tip !== s.tipText.trim()) { x.tip = s.tipText.trim(); changed = true; }
    return { ...s, tipUid: null, tipText: '', ...(changed ? { plan, hist: [...s.hist, s.plan].slice(-40) } : {}) };
  }
  sig(o: ReturnType<typeof totals>['G'][string] | undefined) { return o ? JSON.stringify([o.lo, o.hi, o.by]) : ''; }
  flashes(s: S, plan: Plan) { const a = totals(s.plan, this.ex).G, b = totals(plan, this.ex).G, flash = { ...s.flash }; for (const g of GROUPS) if (this.sig(a[g]) !== this.sig(b[g])) flash[g] = (flash[g] ?? 0) + 1; return flash; }
  commit(s: S, plan: Plan, extra: Partial<S> = {}) {
    this.setState({ plan, hist: [...s.hist, s.plan].slice(-40), flash: this.flashes(s, plan), toast: '', toastUndo: true, newUid: null, tipNew: null, copyOpen: false, ...extra } as S);
    if (extra.toast) this.fade();
    this.draftSoon();
  }

  // ---------------------------------------------------------------- drafts: unsent work, saved for this teacher only
  draftSoon() { clearTimeout(this.draftT); this.draftT = window.setTimeout(() => this.keepDraft(), 900); }
  keepDraft() {
    clearTimeout(this.draftT);
    const s = this.withTip(this.state);
    if (s.screen !== 'ficha' || !s.d) return;
    const k = this.key(s), dirty = this.isDirty(s), body = { plan: s.plan, mname: s.mname, mdesc: s.mdesc }, had = !!s.d.drafts[k];
    if (!dirty && !had) return;
    this.setState((x) => { if (!x.d) return null; const drafts = { ...x.d.drafts }; if (dirty) drafts[k] = clone(body); else delete drafts[k]; return { d: { ...x.d, drafts } }; });
    this.unsaved.set(k, dirty ? body : null);
    this.sendDrafts();
  }
  private unsaved = new Map<string, Draft | null>(); private sure = false;
  /** Sends whatever isn't on the server yet. Runs again when the internet comes back, whatever screen is open. */
  sendDrafts = () => {
    this.sending = this.sending.then(async () => {
      try {
        for (const [k, body] of [...this.unsaved]) {
          if (body) await api.send('POST', 'plan_drafts?on_conflict=teacher_id,target', { target: k, body, updated_at: new Date().toISOString() }, 'resolution=merge-duplicates,return=minimal');
          else await api.send('DELETE', `plan_drafts?target=eq.${encodeURIComponent(k)}`);
          if (this.unsaved.get(k) === body) this.unsaved.delete(k);
        }
        if (this.state.warn && !this.unsaved.size) this.setState({ warn: '' });
      } catch { this.setState({ warn: 'Sem internet: o que falta enviar ainda não foi guardado. Não feche esta página.' }); }
    });
  };
  leave(screen: Screen) {
    if (this.state.d?.me.temp_password) return;
    this.keepDraft();
    const s = this.withTip(this.state);
    this.setState({ screen, prev: s.screen, plan: s.plan, hist: s.hist, tipUid: null, picking: false, deleted: null, toast: '', msg: '', ask: null, cred: null, ac: { a: '', b: '', show: false, err: '' } });
    if (screen === 'progresso' && s.sid) void this.loadProgress(s.sid);
    this.toTop();
  }
  enterFicha(who: Pick<S, 'mode'> & Partial<Pick<S, 'mid' | 'sid'>>) {
    this.keepDraft();
    const s = { ...this.state, ...who }, b = this.base(s), dr = s.d?.drafts[this.key(s)];
    this.setState({ ...who, screen: 'ficha', prev: s.screen, msg: '', cred: null, ask: null, plan: clone(dr?.plan ?? b.plan), hist: [], mname: dr?.mname ?? b.mname, mdesc: dr?.mdesc ?? b.mdesc, nameErr: '', day: 0, dayDir: '', picking: false, flash: {}, toast: '', copyOpen: false,
      newUid: null, openUid: null, tipUid: null, tipText: '', tipNew: null, saOpen: false, saName: '', saErr: '', deleted: null } as Partial<S> as S);
    this.toTop();
  }
  async loadProgress(sid: string) {
    this.setState({ prog: null, loadOpen: null });
    try {
      const [ses, loads] = await Promise.all([api.get<Sess[]>(`finished_sessions?select=id,day,label,name,sets_done,items_total,feel&student_id=eq.${sid}&order=started_at.desc&limit=400`), api.get<Load[]>(`load_logs?select=exercise_id,weight_kg,logged_at&student_id=eq.${sid}&order=logged_at.desc&limit=1500`)]);
      if (this.state.sid === sid) this.setState({ prog: { sid, ses: ses.reverse(), loads: loads.reverse() } });
    } catch { this.say('Sem internet. O progresso não abriu.'); }
  }
  /** Moving an exercise up or down slides the cards to their new place. */
  slide(e: Event) {
    const list = (e.currentTarget as HTMLElement).closest('[data-list]');
    if (!list || this.calm()) return;
    const top: Record<string, number> = {}, all = () => list.querySelectorAll<HTMLElement>('[data-uid]');
    all().forEach((el) => { top[el.dataset.uid!] = el.getBoundingClientRect().top; });
    requestAnimationFrame(() => all().forEach((el) => { const dy = top[el.dataset.uid!] - el.getBoundingClientRect().top; if (dy) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' }); }));
  }

  // ---------------------------------------------------------------- sending plans and templates
  save = () => {
    const s = this.withTip(this.state), d = s.d!, k = this.key(s);
    const hole = s.plan.days.find((x) => !x.items.length);
    if (hole) { this.setState({ plan: s.plan, hist: s.hist, tipUid: null, toast: `O Treino ${hole.L} está vazio. Adicione exercícios ou apague este treino.`, toastUndo: false }); this.fade(); return; }
    clearTimeout(this.draftT); this.unsaved.delete(k);
    // Whatever is changed while this is travelling stays on the screen, as not sent yet.
    this.setState({ plan: s.plan, hist: s.hist, tipUid: null, tipText: '' });
    if (s.mode === 'aluno') {
      const stu = d.people.find((p) => p.id === s.sid)!;
      void this.run(async () => {
        await this.sending;
        try { await api.rpc('send_plan', { p_student: s.sid, p_days: toDb(s.plan), p_seen: d.plans[s.sid!]?.id ?? null }); } catch (e) {
          if (e instanceof ApiError && e.kind === 'conflito') { await this.reload(); this.draftSoon(); this.say(`Outro professor enviou uma ficha para ${stu.name.split(' ')[0]} agora há pouco. A sua ainda está aqui. Para trocar a dele pela sua, toque de novo em "Salvar e enviar".`); return; }
          throw e;
        }
        await this.reload();
        this.setState({ msg: '', picking: false, toastUndo: false, toast: `Ficha enviada. ${stu.name.split(' ')[0]} vê na próxima vez que abrir o app.` }); this.fade();
      });
      return;
    }
    const m = d.models.find((x) => x.id === s.mid), err = m?.isDefault ? '' : nameError(d.models, s.mname, s.mid);
    if (err) { this.setState({ nameErr: err }); this.toTop(); return; }
    void this.run(async () => {
      await this.sending;
      let r: { id: number };
      try { r = await api.rpc<{ id: number }>('save_template', { p_id: s.mid, p_name: s.mname.trim(), p_note: s.mdesc.trim(), p_days: toDb(s.plan), p_rev: m?.rev ?? null }); } catch (e) {
        if (e instanceof ApiError && e.kind === 'conflito') { await this.reload(); this.say('Outro professor mudou este modelo agora há pouco. O seu ainda está aqui. Para trocar o dele pelo seu, toque de novo em "Salvar modelo".'); return; }
        throw e;
      }
      if (s.d!.drafts[k]) await api.send('DELETE', `plan_drafts?target=eq.${encodeURIComponent(k)}`);
      await this.reload();
      this.setState({ msg: '', mid: r.id, picking: false, toastUndo: false, mname: s.mname.trim(), mdesc: s.mdesc.trim(), nameErr: '', toast: m?.isDefault ? 'Treino Básico salvo.' : 'Modelo salvo.' }); this.fade();
    }, { 23505: 'Já existe um modelo com esse nome. Escolha outro.' });
  };
  newModel(name: string, desc: string, days: Dia[], after: (id: number) => void) {
    void this.run(async () => { const r = await api.rpc<{ id: number }>('save_template', { p_id: null, p_name: name, p_note: desc, p_days: toDb({ days }), p_rev: null }); await this.reload(); after(r.id); }, { 23505: 'Já existe um modelo com esse nome. Escolha outro.', dia_vazio: 'Há um treino vazio. Adicione exercícios ou apague esse treino antes.' });
  }
  noTips(days: Dia[]) { return clone(days).map((d) => ({ ...d, items: d.items.map((x) => ({ ...x, tip: '', uid: newUid() })) })); }

  // ---------------------------------------------------------------- what the screens show
  vals() {
    const s = this.state, d = s.d, ex = this.ex, today = gymDay(), first = (n: string) => n.split(' ')[0], P = d?.people ?? [], models = d?.models ?? [];
    const dayGap = (iso: string) => Math.round((Date.parse(today) - Date.parse(gymDay(iso))) / 864e5);
    const nav = (on: boolean) => ({ cur: (on ? 'page' : undefined) as 'page' | undefined, bg: on ? 'var(--red)' : 'transparent' }), on = (...x: Screen[]) => nav(x.includes(s.screen));
    const deep: Partial<Record<Screen, number>> = { alunos: 0, modelos: 1, exercicios: 2, academia: 3, conta: 4, novo: 5, ficha: 5, progresso: 6, dados: 7, exercicio: 8 };
    const enter = s.prev === null ? '' : (deep[s.screen] ?? 0) >= (deep[s.prev] ?? 0) ? 'e-fwd' : 'e-back';
    const chip = (x: boolean) => ({ on: x, border: x ? '#161616' : 'var(--line)', bg: x ? '#161616' : 'var(--card)', color: x ? '#FFFFFF' : 'var(--text)' });
    const okBtn = (clean: boolean, a: string, b: string) => ({ clean, saveBg: clean ? 'var(--oksoft)' : 'var(--red)', saveFg: clean ? 'var(--ok)' : '#FFFFFF', saveLabel: clean ? a : b });
    const pass = { type: 'password' as const };

    // ---------- students
    const status = (p: Person) => {
      const pl = d?.plans[p.id], gap = pl ? dayGap(pl.at) : 0, kind = !pl ? 'none' : gap >= 90 ? 'old' : 'ok', draft = !!d?.drafts[`aluno:${p.id}`];
      const info = pl ? `ficha de ${gap ? dm(gymDay(pl.at)) : 'hoje'}, ${count(pl.days.length, 'treino', 'treinos')}` : `começou em ${dm(gymDay(p.since))}`;
      return { kind, draft, info, tag: !p.active ? 'Desativado' : draft ? 'Falta enviar' : kind === 'none' ? 'Sem ficha' : kind === 'old' ? `Ficha de ${Math.floor(gap / 30)} meses` : 'Em dia' };
    };
    const act = P.filter((p) => p.active), off = P.filter((p) => !p.active), counts: Record<string, number> = { todos: act.length, none: act.filter((p) => status(p).kind === 'none').length, old: act.filter((p) => status(p).kind === 'old').length, off: off.length };
    const filters = [['todos', 'Todos'], ['none', 'Sem ficha'], ['old', 'Ficha antiga'], ...(off.length || s.filter === 'off' ? [['off', 'Desativados']] : [])].map(([k, label]) => ({ label, count: counts[k], pick: () => this.setState({ filter: k }), ...chip(s.filter === k) }));
    const q = plain(s.q.trim()), rank: Record<string, number> = { none: 0, old: 1, ok: 2 }, yrs = (p: Person) => ageOf(p.dob, today), ageText = (p: Person) => { const a = yrs(p); return a === null ? 'idade não informada' : `${a} anos`; };
    const students = (s.filter === 'off' ? off : act).map((p) => ({ p, st: status(p) })).filter(({ p, st }) => (['off', 'todos'].includes(s.filter) || st.kind === s.filter) && (!q || plain(p.name).includes(q)))
      .sort((a, b) => rank[a.st.kind] - rank[b.st.kind] || a.p.name.localeCompare(b.p.name)).map(({ p, st }) => ({
        name: p.name, age: yrs(p) ?? '—', info: st.info, tag: st.tag, ini: p.name.split(' ').filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join(''),
        tagBg: !p.active ? '#E4E0DA' : st.draft || st.kind === 'old' ? '#FFF1CC' : st.kind === 'ok' ? 'var(--oksoft)' : 'var(--redsoft)', tagColor: !p.active ? 'var(--muted)' : st.draft || st.kind === 'old' ? '#3F3200' : st.kind === 'ok' ? 'var(--ok)' : 'var(--redtext)',
        open: () => { if (p.active) this.enterFicha({ mode: 'aluno', sid: p.id }); else { this.setState({ sid: p.id }); this.leave('dados'); } } }));

    // ---------- plan editor
    const stu = P.find((p) => p.id === s.sid) ?? NOBODY, plan = s.plan, day = Math.min(s.day, plan.days.length - 1), cur = plan.days[day], isModel = s.mode === 'modelo';
    const editDay = (f: (x: Dia, p: Plan) => void, extra: Partial<S> = {}) => { const w = this.withTip(this.state), p = clone(w.plan); f(p.days[day], p); this.commit(w, p, { tipUid: null, tipText: '', ...extra }); };
    const settle = (patch: Partial<S>) => { const w = this.withTip(this.state); this.setState({ plan: w.plan, hist: w.hist, tipUid: null, tipText: '', ...patch } as S); if (w !== this.state) this.draftSoon(); };
    const tabs = plan.days.map((x, i) => ({ L: x.L, on: i === day, count: `${x.name || 'Sem nome'} · ${count(x.items.length, 'exercício', 'exercícios')}`, border: i === day ? 'var(--red)' : 'var(--line)', bg: i === day ? 'var(--red)' : 'var(--card)', color: i === day ? '#FFFFFF' : 'var(--text)',
      pick: () => settle({ day: i, dayDir: i > day ? 'e-fwd' : i < day ? 'e-back' : '', picking: false, copyOpen: false, openUid: null, toast: '' }) }));
    const rows = cur.items.map((it, i) => {
      const c = ex(it.ex), isReps = it.kind === 'reps', counted = GROUPS.includes(c.g) && isReps, set = (x: Partial<It>) => editDay((dd) => Object.assign(dd.items[i], x)), open = s.openUid === it.uid, tipEditing = s.tipUid === it.uid;
      const jump = it.secs < 60 ? 5 : it.secs < 300 ? 30 : 60, down = it.secs <= 60 ? 5 : it.secs <= 300 ? 30 : 60;
      const step = (label: string, v: number, dn: () => void, up: () => void, what: string) => ({ label, val: v, dn, up, dnA: `Diminuir ${what}`, upA: `Aumentar ${what}` });
      const steps = [step('Séries', it.sets, () => set({ sets: Math.max(it.sets - 1, 1) }), () => set({ sets: Math.min(it.sets + 1, 20) }), 'séries')];
      if (isReps) steps.push(step('De', it.min, () => set({ min: Math.max(it.min - 1, 1) }), () => set({ min: Math.min(it.min + 1, 200), max: Math.min(200, Math.max(it.max, it.min + 1)) }), 'o mínimo'), step('Até', it.max, () => set({ max: Math.max(it.max - 1, 1), min: Math.min(it.min, Math.max(it.max - 1, 1)) }), () => set({ max: Math.min(it.max + 1, 200) }), 'o máximo'));
      if (it.kind === 'tempo') steps.push(step('Segundos', it.secs, () => set({ secs: Math.max(it.secs - down, 5) }), () => set({ secs: Math.min(it.secs + jump, 7200) }), 'o tempo'));
      return {
        uid: it.uid, num: i + 1, n: c.n, img: small(c), noImg: !c.media, gl: groupName(c.g), open, steps, recipe: `${it.sets} × ${isReps ? (it.min === it.max ? it.min : `${it.min} a ${it.max}`) : it.kind === 'falha' ? 'até a falha' : timeShort(it.secs)} · ${timeShort(it.rest)}${it.tech === 'Normal' ? '' : ` · ${it.tech}`}`,
        sum: counted ? `${spread(it.sets * it.min, it.sets * it.max)} rep.` : 'fora da conta', sumColor: counted ? 'var(--text)' : 'var(--muted)', kind: it.kind, rest: String(it.rest), tech: it.tech, tip: it.tip,
        rests: [...new Set([0, 30, 45, 60, 90, 120, 180, it.rest])].sort((a, b) => a - b).map((n) => ({ v: String(n), label: n ? timeShort(n) : 'Sem descanso' })),
        tipShown: !!it.tip && !tipEditing, tipEditing, canTip: !it.tip && !tipEditing, tipCls: s.tipNew === it.uid ? 'newrow' : '', border: open ? '2px solid #161616' : '1px solid var(--line)', chev: open ? 'rotate(180deg)' : 'none', toggle: () => settle({ openUid: open ? null : it.uid, toast: '' }),
        editTip: () => { this.want = true; settle({ tipUid: it.uid, tipText: it.tip, toast: '' }); }, cls: it.uid === s.newUid ? 'newrow' : '', first: i === 0, last: i === cur.items.length - 1, upOp: i === 0 ? 0.35 : 1, downOp: i === cur.items.length - 1 ? 0.35 : 1,
        setKind: (e: Event) => set({ kind: val(e) as Kind }), setRest: (e: Event) => set({ rest: Number(val(e)) }), setTech: (e: Event) => set({ tech: val(e) }),
        up: (e: Event) => { this.slide(e); editDay((x) => { x.items.splice(i - 1, 0, x.items.splice(i, 1)[0]); }); }, down: (e: Event) => { this.slide(e); editDay((x) => { x.items.splice(i + 1, 0, x.items.splice(i, 1)[0]); }); },
        repeat: () => { const uid = newUid(); editDay((x) => { x.items.splice(i + 1, 0, { ...x.items[i], uid }); }, { newUid: uid, openUid: uid, toast: `${c.n} repetido no Treino ${cur.L}.` }); }, remove: () => editDay((x) => { x.items.splice(i, 1); }, { toast: `${c.n} saiu do Treino ${cur.L}.` }),
        moves: plan.days.map((x, j) => ({ L: x.L, j })).filter((m) => m.j !== day).map((m) => ({ L: m.L, go: () => editDay((x, p) => { p.days[m.j].items.push(x.items.splice(i, 1)[0]); }, { toast: `${c.n} foi para o Treino ${m.L}.` }) })),
      };
    });

    const all = Object.values(s.ex), best = (list: Ex[], w: string) => list.sort((a, b) => (w ? Number(b.key.startsWith(w)) - Number(a.key.startsWith(w)) : 0) || a.n.localeCompare(b.n)), hit = (c: Ex, w: string) => w.split(/\s+/).every((x) => c.key.includes(x));
    const more = (n: number) => (n > SHOWN ? `Mostrando ${SHOWN} de ${n}. Digite o nome para achar mais rápido.` : '');
    const pq = plain(s.pq.trim()), inDay = new Set(cur.items.map((x) => x.ex)), found = s.picking ? best(all.filter((c) => !c.hidden && (s.pg === 'Todos' || c.g === s.pg) && hit(c, pq)), pq) : [];
    const pickList = found.slice(0, SHOWN).map((c) => {
      const has = inDay.has(c.id);
      return { n: c.n, img: small(c), noImg: !c.media, on: has, mark: has ? '✓' : '+', aria: `${has ? 'Tirar' : 'Adicionar'} ${c.n}`, sub: has ? `No Treino ${cur.L}` : groupName(c.g), subColor: has ? 'var(--ok)' : 'var(--muted)', subWeight: has ? 700 : 400, plusBg: has ? 'var(--ok)' : 'var(--red)', border: has ? 'var(--ok)' : 'var(--line)',
        add: () => { if (has) editDay((x) => { x.items = x.items.filter((y) => y.ex !== c.id); }, { toast: `${c.n} saiu do Treino ${cur.L}.` }); else editDay((x) => { x.items.push({ uid: newUid(), ex: c.id, sets: 3, kind: c.g === 'Cardio' || c.g === 'Alongamento' ? 'tempo' : 'reps', min: 10, max: 12, secs: c.g === 'Cardio' ? 600 : 30, rest: 60, tech: 'Normal', tip: '' }); }); } };
    });
    const To = totals(plan, ex), sums = Object.values(To.G), maxHi = Math.max(1, ...sums.map((o) => o.hi)), gs = sums.reduce((a, o) => a + o.sets, 0);
    const groups = GROUPS.filter((g) => To.G[g]).map((g) => { const o = To.G[g], n = s.flash[g] ?? 0, by = Object.keys(o.by); return { label: groupName(g), total: spread(o.lo, o.hi), pct: Math.round((o.hi / maxHi) * 100), cls: n ? (n % 2 ? 'fa' : 'fb') : '', note: count(o.sets, 'série', 'séries') + (by.length === 1 ? ` no ${by[0]}` : ''), by: by.length > 1 ? plan.days.filter((x) => o.by[x.L]).map((x) => `${x.L}: ${spread(o.by[x.L].lo, o.by[x.L].hi)}`).join(' · ') : '' }; });

    // ---------- templates
    const sumM = (m: Model) => `${count(m.days.length, 'treino', 'treinos')}, ${count(m.days.reduce((a, x) => a + x.items.length, 0), 'exercício', 'exercícios')}`, subM = (m: Model) => (m.desc ? `${m.desc} · ` : '') + sumM(m);
    const curModel = models.find((m) => m.id === s.mid), basico = models.find((m) => m.isDefault), isBasico = isModel && !!curModel?.isDefault, planEmpty = !filled(plan), canStart = !isModel && planEmpty, dirty = this.isDirty(this.withTip(s)), isNew = isModel && !s.mid, saveOff = !dirty && !isNew, hasPlan = !!d?.plans[stu.id];
    const applyModel = (days: Dia[], toast: string) => this.commit(this.state, { days: this.noTips(days) }, { day: 0, copyOpen: false, toast }), copyName = (n: string) => { const b = `${n.slice(0, 28)} (cópia`; let k = 1, x = `${b})`; while (nameError(models, x, null)) x = `${b} ${++k})`; return x; };
    const sources = !canStart || !s.copyOpen ? [] : [{ title: 'Modelos', items: models.filter((m) => !m.isDefault && filled(m)).map((m) => ({ name: m.name, sub: subM(m), use: () => applyModel(m.days, `Modelo "${m.name}" copiado. Ajuste o que precisar.`) })) },
      { title: 'Fichas de alunos', items: act.filter((p) => d!.plans[p.id] && p.id !== stu.id).map((p) => ({ name: p.name, sub: status(p).info, use: () => applyModel(d!.plans[p.id].days, `Ficha de ${first(p.name)} copiada, sem as dicas. Ajuste o que precisar.`) })) }].filter((g) => g.items.length);
    const confirmTip = () => { const st = this.state, w = this.withTip(st), txt = st.tipText.trim(); if (w.plan === st.plan) this.setState({ tipUid: null, tipText: '' }); else this.commit(st, w.plan, { tipUid: null, tipText: '', tipNew: txt ? st.tipUid : null, toast: txt ? 'Dica adicionada.' : 'Dica removida.' }); };

    // ---------- student form
    const isNovo = s.screen === 'novo', fk = isNovo ? 'novo' : stu.id, blank: Form = { name: '', sex: '', dob: '', phone: '', goal: '', note: '', ok: false, user: '', errs: {} };
    const f0: Form = isNovo ? blank : { name: stu.name, sex: stu.sex, dob: stu.dob, phone: stu.phone, goal: stu.goal, note: stu.note, ok: !!stu.note, user: stu.user, errs: {} }, fo = s.fd[fk] ?? f0;
    const setF = (x: Partial<Form>, clear = Object.keys(x)[0]) => { const errs = { ...fo.errs }; delete errs[clear]; this.setState({ fd: { ...s.fd, [fk]: { ...fo, ...x, errs } }, msg: '' }); }, noFd = () => { const x = { ...this.state.fd }; delete x[fk]; return x; };
    const taken = (u: string) => [...P, ...(d?.team ?? [])].some((p) => p.user === u), fUser = fo.user || (isNovo ? freeUser(fo.name, taken) : stu.user), clean = (['name', 'sex', 'dob', 'phone', 'goal', 'note'] as const).every((k) => fo[k] === f0[k]);
    const goals = ['Fortalecimento', 'Emagrecimento', 'Hipertrofia', 'Condicionamento', 'Mobilidade', 'Qualidade de vida'];
    const payload = () => ({ name: fo.name.trim(), username: fUser, sex: fo.sex, birth_date: fo.dob.split('/').reverse().join('-'), phone: fo.phone.replace(/\D/g, ''), goal: fo.goal, health_note: fo.note.trim(), health_consent: fo.ok });
    const checkF = () => {
      const e: Record<string, string> = {}, digits = fo.phone.replace(/\D/g, '').length;
      if (fo.name.trim().split(/\s+/).length < 2) e.name = 'Escreva o nome e o sobrenome.'; else if (fo.name.trim().length > 60) e.name = 'O nome é grande demais. Abrevie.';
      if (ageOf(fo.dob, today) === null) e.dob = 'Escreva a data completa, ex.: 14/03/1961.';
      if (!fo.sex) e.sex = 'Escolha mulher ou homem.';
      if (digits && digits < 10) e.phone = 'Faltam números. Escreva com o DDD.';
      if (isNovo && !/^(?=.{3,40}$)[a-z0-9]+(\.[a-z0-9]+)*$/.test(fUser)) e.user = 'Use letras sem acento, números e ponto. Ex.: maria.silva'; else if (isNovo && taken(fUser)) e.user = 'Já existe alguém com esse usuário.';
      if (fo.note.trim() && !fo.ok) e.ok = 'Marque se o aluno autorizou, ou apague o cuidado de saúde.';
      if (Object.keys(e).length) this.setState({ fd: { ...s.fd, [fk]: { ...fo, errs: e } } });
      return !Object.keys(e).length;
    };
    const f = { name: fo.name, dob: fo.dob, phone: fo.phone, note: fo.note, user: fUser, setName: (e: Event) => setF({ name: val(e) }), setDob: (e: Event) => setF({ dob: dateMask(val(e)) }), setPhone: (e: Event) => setF({ phone: phoneMask(val(e)) }), setNote: (e: Event) => setF({ note: val(e).slice(0, 300) }, 'ok'), setUser: (e: Event) => setF({ user: plain(val(e)).replace(/[^a-z0-9.]/g, '') }),
      errName: fo.errs.name, errDob: fo.errs.dob, errPhone: fo.errs.phone, errUser: fo.errs.user, errOk: fo.errs.ok, errSex: fo.errs.sex, sexes: [['mulher', 'Mulher'], ['homem', 'Homem']].map(([k, label]) => ({ label, pick: () => setF({ sex: k }), ...chip(fo.sex === k) })),
      goals: [...goals, ...(fo.goal && !goals.includes(fo.goal) ? [fo.goal] : [])].map((g) => ({ label: g, pick: () => setF({ goal: fo.goal === g ? '' : g }), ...chip(fo.goal === g) })), askOk: !!fo.note.trim(), ok: fo.ok, okMark: fo.ok ? '✓' : '', okBg: fo.ok ? 'var(--ok)' : 'var(--card)', okBorder: fo.ok ? 'var(--ok)' : '#8A857D', toggleOk: () => setF({ ok: !fo.ok }), ...okBtn(clean, '✓ Dados salvos', 'Salvar dados') };
    const giveCred = (c: Cred, patch: Partial<S> = {}) => { this.wantCred = true; this.setState({ ...patch, cred: c, copied: false, msg: '' } as S); };
    const createStu = () => { if (checkF()) void this.run(async () => { const r = await api.rpc<{ id: string; username: string; password: string }>('create_student', { d: payload() }); giveCred({ name: fo.name.trim(), user: r.username, pass: r.password, phone: fo.phone, sid: r.id, kind: 'novo' }, { fd: noFd(), screen: 'alunos', prev: 'novo', q: '', filter: 'todos' }); this.toTop(); await this.reload().catch(() => {}); }, { usuario_existe: 'Já existe alguém com esse usuário. Mude o usuário e salve de novo.' }); };
    const saveStu = () => { if (checkF()) void this.run(async () => { await api.rpc('update_student', { p_id: stu.id, d: payload() }); await this.reload(); this.say('Dados salvos.', { fd: noFd() }); }); };
    const setActive = (p: Person, active: boolean, team: boolean) => void this.run(async () => { await api.rpc(team ? 'set_teacher_active' : 'set_student_active', { p_id: p.id, p_active: active }); await this.reload(); this.say(active ? `${team ? p.name : first(p.name)} pode entrar de novo.` : `${team ? p.name : first(p.name)} não entra mais no ${team ? 'painel' : 'app'}.`, { ask: null, ...(active ? { filter: 'todos' } : {}) }); });
    const reset = (p: Person, team: boolean) => void this.run(async () => { const r = await api.rpc<{ password: string }>('reset_password', { p_id: p.id }); giveCred({ name: p.name, user: p.user, pass: r.password, phone: p.phone, kind: team ? 'profsenha' : 'senha' }); });

    // ---------- progress
    const g0 = s.prog?.sid === stu.id ? s.prog : null;
    const pr = { none: !!g0 && !g0.ses.length, some: !!g0?.ses.length, ago: '', lastLine: '', month: '', prevMonth: '', weeks: [] as { n: number; h: number; bg: string; label: string }[], weeksAria: '', last: [] as { date: string; day: string; did: string; feel: string; bg: string; fg: string }[],
      loads: [] as { id: string; n: string; img: string; noImg: boolean; now: string; gain: string; gc: string; gw: number; stroke: string; pts: string; chart: ReturnType<App['loadChart']>; open: boolean; toggle: () => void }[] };
    if (g0?.ses.length && s.screen === 'progresso') {
      const z = g0.ses.at(-1)!, gap = Math.round((Date.parse(today) - Date.parse(z.day)) / 864e5), monday = new Date(`${today}T12:00:00Z`), title = (l: string) => (l.length <= 2 ? `Treino ${l}` : l), kgs = (n: number) => String(n).replace('.', ',');
      monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
      const iso = (weeks: number) => { const x = new Date(monday); x.setUTCDate(x.getUTCDate() + 7 * weeks); return x.toISOString().slice(0, 10); }, tallest = Math.max(1, ...Array.from({ length: 8 }, (_, i) => g0.ses.filter((x) => x.day >= iso(i - 7) && x.day < iso(i - 6)).length));
      pr.weeks = Array.from({ length: 8 }, (_, i) => { const n = g0.ses.filter((x) => x.day >= iso(i - 7) && x.day < iso(i - 6)).length; return { n, h: n ? Math.round((n * 90) / Math.max(3, tallest)) : 4, bg: n ? 'var(--bar)' : '#A8A39B', label: dm(iso(i - 7)) }; });
      pr.weeksAria = 'Treinos por semana: ' + pr.weeks.map((w) => `semana de ${w.label}, ${w.n}`).join('; ');
      const mo = +today.slice(5, 7), prevM = mo === 1 ? `${+today.slice(0, 4) - 1}-12` : `${today.slice(0, 4)}-${String(mo - 1).padStart(2, '0')}`, inM = (m: string) => g0.ses.filter((x) => x.day.startsWith(m)).length;
      pr.ago = gap === 0 ? 'Hoje' : gap === 1 ? 'Ontem' : `Há ${gap} dias`; pr.lastLine = `${dm(z.day)}, ${title(z.label)}`; pr.month = count(inM(today.slice(0, 7)), 'treino', 'treinos'); pr.prevMonth = `${inM(prevM)} em ${MONTHS[(mo + 10) % 12]}`;
      const FE: Record<string, [string, string]> = { Leve: ['var(--oksoft)', 'var(--ok)'], Bom: ['#EDEAE5', 'var(--text)'], Pesado: ['var(--redsoft)', 'var(--redtext)'] };
      pr.last = g0.ses.slice(-6).reverse().map((x) => ({ date: dm(x.day), day: title(x.label) + (x.name ? ` · ${x.name}` : ''), did: `${Object.keys(x.sets_done).length} de ${count(x.items_total, 'exercício', 'exercícios')}`, feel: x.feel ?? '—', bg: FE[x.feel ?? '']?.[0] ?? 'transparent', fg: FE[x.feel ?? '']?.[1] ?? 'var(--muted)' }));
      const by = new Map<string, Map<string, number>>();
      for (const l of g0.loads) { const m = by.get(l.exercise_id) ?? new Map<string, number>(), dd = gymDay(l.logged_at); m.set(dd, Math.max(m.get(dd) ?? 0, l.weight_kg)); by.set(l.exercise_id, m); }
      const now = (d!.plans[stu.id]?.days ?? []).flatMap((x) => x.items.map((i) => i.ex)), order = [...new Set([...now.filter((x) => by.has(x)), ...by.keys()])];
      pr.loads = order.map((id) => {
        const c = ex(id), h = [...by.get(id)!].map(([dd, kg]) => ({ date: dm(dd), kg })).slice(-6), ks = h.map((x) => x.kg), g = +(ks.at(-1)! - ks[0]).toFixed(1), mx = Math.max(...ks), mn = Math.min(...ks), open = s.loadOpen === id;
        return { id, n: c.n, img: small(c), noImg: !c.media, now: `${kgs(ks.at(-1)!)} kg`, gain: h.length === 1 ? `Primeiro peso em ${h[0].date}` : g > 0 ? `Subiu ${kgs(g)} kg desde ${h[0].date}` : g < 0 ? `Desceu ${kgs(-g)} kg desde ${h[0].date}` : `Mesmo peso desde ${h[0].date}`, gc: g > 0 ? 'var(--ok)' : 'var(--muted)', gw: g > 0 ? 700 : 400, stroke: g > 0 ? '#1E7A3B' : '#8A857D',
          pts: ks.map((k, i) => `${Math.round(h.length === 1 ? 38 : 4 + (i * 68) / (h.length - 1))},${Math.round(mx === mn ? 16 : 28 - ((k - mn) / (mx - mn)) * 24)}`).join(' '), chart: this.loadChart(h, 420, 36, 100), open, toggle: () => this.setState({ loadOpen: open ? null : id }) };
      });
    }
    const subs = ([['ficha', 'Ficha', () => this.enterFicha({ mode: 'aluno', sid: stu.id })], ['progresso', 'Progresso', () => this.leave('progresso')], ['dados', s.fd[stu.id] && !clean && s.screen !== 'dados' ? 'Dados · falta salvar' : 'Dados', () => this.leave('dados')]] as [Screen, string, () => void][]).filter((x) => stu.active || x[0] !== 'ficha')
      .map(([k, label, go]) => { const o = s.screen === k; return { label, cur: (o ? 'page' : undefined) as 'page' | undefined, line: o ? 'var(--red)' : 'transparent', color: o ? 'var(--redtext)' : 'var(--muted)', go: () => { if (!o) go(); } }; });

    // ---------- exercises
    const special: Record<string, (c: Ex) => boolean> = { 'Sem animação': (c) => !c.media, Escondidos: (c) => c.hidden }, xq = plain(s.xq.trim()), xFound = s.screen !== 'exercicios' ? [] : best(all.filter((c) => (special[s.xg] ? special[s.xg](c) : s.xg === 'Todos' || c.g === s.xg) && hit(c, xq)), xq);
    const xRows = xFound.slice(0, SHOWN).map((c) => ({ n: c.n, img: small(c), noImg: !c.media, sub: groupName(c.g) + (c.load ? '' : ' · sem peso'), tag: c.hidden ? 'Escondido' : c.media ? '' : 'Sem animação', op: c.hidden ? 0.75 : 1, open: () => { this.setState({ xid: c.id }); this.leave('exercicio'); } }));
    const xk = s.xid ?? 'novo', xb = s.xid ? ex(s.xid) : null, x0: XForm = xb ? { n: xb.n, g: xb.g, load: xb.load, hidden: xb.hidden, err: '' } : { n: '', g: 'Peito', load: true, hidden: false, err: '' }, xo = s.xd[xk] ?? x0, setX = (p: Partial<XForm>) => this.setState({ xd: { ...s.xd, [xk]: { ...xo, err: '', ...p } }, msg: '' });
    const sw = (o: boolean) => ({ on: o, bg: o ? 'var(--ok)' : '#8A857D', pos: o ? 'flex-end' : 'flex-start' }), xSame = !!xb && xo.n === x0.n && xo.g === x0.g && xo.load === x0.load && xo.hidden === x0.hidden;
    const saveX = () => {
      const n = xo.n.trim(), dup = n !== x0.n && all.some((c) => c.id !== s.xid && plain(c.n) === plain(n));
      if (n.length < 2 || dup) { setX({ err: dup ? 'Já existe um exercício com esse nome.' : 'Dê um nome ao exercício.' }); return; }
      void this.run(async () => {
        const row = { name: n, muscle_group: xo.g, uses_weight: xo.load, active: !xo.hidden };
        if (s.xid) await api.send('PATCH', `exercises?id=eq.${s.xid}`, row); else await api.send('POST', 'exercises', { ...row, id: 'T' + crypto.randomUUID().replace(/-/g, '').slice(0, 11).toUpperCase(), has_media: false });
        const xd = { ...this.state.xd }; delete xd[xk];
        const list = await loadExercises();
        this.say('Exercício salvo.', { ex: list, xd, screen: 'exercicios', prev: 'exercicio' }); this.toTop();
      });
    };
    const xe = { title: xb?.n ?? 'Novo exercício', old: !!xb, n: xo.n, g: xo.g, img: xb ? moving(xb) : '', noImg: !xb?.media, err: xo.err, setN: (e: Event) => setX({ n: val(e) }), setG: (e: Event) => setX({ g: val(e) }), groups: ALL_GROUPS.map((v) => ({ v, label: groupName(v) })),
      gHint: GROUPS.includes(xo.g) ? 'As repetições entram no total deste grupo.' : 'Este grupo não entra no total de repetições.', loadS: sw(xo.load), loadSub: xo.load ? 'O aluno anota quantos quilos usou.' : 'O app não pergunta o peso.', toggleLoad: () => setX({ load: !xo.load }), showS: sw(!xo.hidden), showSub: xo.hidden ? 'Escondido: continua nas fichas que já usam.' : 'Os professores podem colocar em fichas novas.', toggleShow: () => setX({ hidden: !xo.hidden }), save: saveX, ...okBtn(xSame, '✓ Exercício salvo', 'Salvar exercício') };

    // ---------- gym, account, access
    const owner = d?.me.role === 'owner';
    const teachers = (d?.team ?? []).map((p) => { const own = p.role === 'owner'; return { name: p.name, nc: p.active ? 'var(--text)' : 'var(--muted)', sub: own ? 'Dono' : p.user + (p.active ? '' : ' · desativado'), canReset: !own && p.active, canOff: !own && p.active && s.ask !== p.id, off: !p.active, asking: s.ask === p.id, reset: () => reset(p, true), ask: () => this.setState({ ask: p.id }), doOff: () => setActive(p, false, true), on: () => setActive(p, true, true) }; });
    const addT = () => {
      const name = s.tName.trim(), phone = s.tPhone, user = freeUser(name, taken);
      if (name.split(/\s+/).length < 2 || user.length < 3) { this.setState({ tErr: 'Escreva o nome e o sobrenome.' }); return; }
      void this.run(async () => { const r = await api.rpc<{ username: string; password: string }>('create_teacher', { p_name: name, p_username: user }); giveCred({ name, user: r.username, pass: r.password, phone, kind: 'prof' }, { tAdd: false, tName: '', tPhone: '', tErr: '' }); await this.reload().catch(() => {}); }, { usuario_existe: 'Já existe alguém com esse usuário.' });
    };
    const gd = s.gd ?? { tel: d?.gym ?? '', err: false }, short = gd.tel.replace(/\D/g, '').length < 10;
    const gy = { prof: gd.tel, e1: gd.err && short ? 'Escreva o número com o DDD.' : '', setProf: (e: Event) => this.setState({ gd: { tel: phoneMask(val(e)), err: false }, msg: '' }),
      save: () => { if (short) { this.setState({ gd: { tel: gd.tel, err: true } }); return; } void this.run(async () => { await api.rpc('set_gym_contact', { p_whatsapp: gd.tel.replace(/\D/g, '') }); this.setState((x) => ({ d: x.d && { ...x.d, gym: gd.tel } })); this.say('Número salvo. O app dos alunos já usa o novo.', { gd: null }); }); }, ...okBtn(gd.tel === d?.gym && !!gd.tel, '✓ Número salvo', 'Salvar número') };
    const A = s.ac, setA = (p: Partial<S['ac']>) => this.setState({ ac: { ...A, err: '', ...p }, msg: '' }), acOk = A.b.length >= 8, bad: Record<string, string> = { errada: 'A senha atual não está certa.', espere: 'Muitas tentativas. Espere 15 minutos.', curta: 'Use pelo menos 8 letras ou números.', longa: 'Essa é grande demais. Use até 70 letras.', facil: 'Essa é fácil de adivinhar. Escolha outra.' };
    const ac = { a: A.a, b: A.b, type: (A.show ? 'text' : 'password') as typeof pass.type, show: A.show, showLabel: A.show ? 'Ocultar' : 'Mostrar', toggle: () => setA({ show: !A.show }), setA: (e: Event) => setA({ a: val(e) }), setB: (e: Event) => setA({ b: val(e) }), hint: A.err || (acOk ? '✓ Boa! Pode salvar.' : 'Use pelo menos 8 letras ou números'), color: A.err ? 'var(--redtext)' : acOk ? 'var(--ok)' : 'var(--muted)',
      save: (e: Event) => { e.preventDefault(); if (!A.a || !acOk) { setA({ err: A.a ? bad.curta : 'Escreva a senha atual.' }); return; } void this.run(async () => { const r = await api.rpc<string>('change_my_password', { p_current: A.a, p_new: A.b }); if (r !== 'ok') { setA({ err: bad[r] ?? 'Não deu certo. Tente de novo.' }); return; }
        const firstTime = d!.me.temp_password; this.setState((x) => ({ d: x.d && { ...x.d, me: { ...x.d.me, temp_password: false } } })); this.say('Senha nova salva.', { ac: { a: '', b: '', show: false, err: '' }, ...(firstTime ? { screen: 'alunos' as Screen, prev: 'conta' as Screen } : {}) }); }); } };
    const K = s.cred, kf = first(K?.name ?? ''), panel = K?.kind === 'prof' || K?.kind === 'profsenha', app = location.origin + import.meta.env.BASE_URL;
    const credMsg = K ? `Olá, ${kf}! Seu acesso ao ${panel ? `painel do professor: ${app}professor/` : `app da Studio Fitness: ${app}`}\nUsuário: ${K.user}\nSenha: ${K.pass}` : '';
    const cr = { title: K?.kind === 'novo' || K?.kind === 'prof' ? `${kf} já pode entrar` : `Senha nova de ${kf}`, user: K?.user, pass: K?.pass, passLabel: K?.kind === 'novo' || K?.kind === 'prof' ? 'Primeira senha' : 'Senha nova', phone: !!K?.phone, isNew: K?.kind === 'novo', copyLabel: s.copied ? '✓ Mensagem copiada' : 'Copiar a mensagem', href: K?.phone ? whatsapp(K.phone.replace(/\D/g, ''), credMsg) : '#',
      copy: () => { navigator.clipboard.writeText(credMsg).then(() => this.setState({ copied: true }), () => this.say('Não deu para copiar. Anote o usuário e a senha.')); }, close: () => this.setState({ cred: null, msg: '' }), plan: () => this.enterFicha({ mode: 'aluno', sid: K!.sid! }) };

    return {
      warn: s.warn, logout: () => void this.leaveAccount(), imgFail: (e: Event) => { (e.target as HTMLElement).style.visibility = 'hidden'; }, pickMore: more(found.length), xMore: more(xFound.length),
      isNovo, f, createStu, saveStu, goNew: () => this.leave('novo'), newStuLabel: s.fd.novo ? 'Continuar cadastro' : '+ Novo aluno', isStuPage: ['progresso', 'dados'].includes(s.screen), isProg: s.screen === 'progresso', isDados: s.screen === 'dados', isStu: !isModel, subs, pr, stuFirst: first(stu.name), stuHead: { title: stu.name, sub: `${ageText(stu)} · ${stu.goal || 'Sem objetivo'}` }, stuOn: stu.active, stuOff: !stu.active,
      askNo: s.ask !== 'aluno', askYes: s.ask === 'aluno', askOff: () => this.setState({ ask: 'aluno', msg: '' }), askCancel: () => this.setState({ ask: null }), doOff: () => setActive(stu, false, false), reactivate: () => setActive(stu, true, false), resetStu: () => reset(stu, false),
      isExs: s.screen === 'exercicios', isExEdit: s.screen === 'exercicio', goExs: () => this.leave('exercicios'), newEx: () => { this.setState({ xid: null }); this.leave('exercicio'); }, xe, xRows, xEmpty: !xRows.length, xq: s.xq, setXq: (e: Event) => this.setState({ xq: val(e) }),
      xChips: ['Todos', ...ALL_GROUPS, ...Object.keys(special).filter((k) => all.some(special[k]) || s.xg === k)].map((g) => ({ label: groupName(g) + (special[g] ? ` · ${all.filter(special[g]).length}` : ''), dash: special[g] ? 'dashed' : 'solid', pick: () => this.setState({ xg: g, msg: '' }), ...chip(s.xg === g) })),
      isOwner: owner, isGym: s.screen === 'academia' && owner, goGym: () => this.leave('academia'), teachers, tOpen: s.tAdd, tClosed: !s.tAdd, openT: () => this.setState({ tAdd: true, msg: '' }), closeT: () => this.setState({ tAdd: false, tName: '', tPhone: '', tErr: '' }), tName: s.tName, tPhone: s.tPhone, tErr: s.tErr, setTName: (e: Event) => this.setState({ tName: val(e), tErr: '' }), setTPhone: (e: Event) => this.setState({ tPhone: phoneMask(val(e)) }), addT, gy,
      isAcct: s.screen === 'conta', mustChange: !!d?.me.temp_password, goAcct: () => this.leave('conta'), userName: first(d?.me.name ?? ''), userLogin: d?.me.username, ac, navE: on('exercicios', 'exercicio'), navG: on('academia'), navC: on('conta'), msg: s.msg, hasCred: !!K, cr, credRef: this.credFocus,
      isAlunos: s.screen === 'alunos', isFicha: s.screen === 'ficha', enter, q: s.q, setQ: (e: Event) => this.setState({ q: val(e) }), filters, students, noStudents: !students.length, goAlunos: () => this.leave('alunos'), goModelos: () => this.leave('modelos'), goBack: () => this.leave(isModel ? 'modelos' : 'alunos'),
      isModelos: s.screen === 'modelos', navA: nav(['alunos', 'novo', 'progresso', 'dados'].includes(s.screen) || (s.screen === 'ficha' && !isModel)), navM: nav(s.screen === 'modelos' || (s.screen === 'ficha' && isModel)),
      modelCards: models.map((m) => ({ name: m.name, sub: subM(m), dayNames: m.days.map((x) => `${x.L}: ${x.name || 'sem nome'}`).join(' · '), tag: d!.drafts[`modelo:${m.id}`] ? 'Falta salvar' : '', edit: () => this.enterFicha({ mode: 'modelo', mid: m.id }) })), newModel: () => this.enterFicha({ mode: 'modelo', mid: null }), newLabel: d?.drafts['modelo:novo'] ? 'Continuar modelo novo' : '+ Novo modelo',
      modelActions: isModel && !!s.mid && !s.picking, canDelete: !isBasico, duplicate: () => { const w = this.withTip(this.state), name = copyName(w.mname.trim() || 'Modelo'); this.keepDraft(); this.newModel(name, w.mdesc, w.plan.days, (id) => { this.enterFicha({ mode: 'modelo', mid: id }); this.setState({ toast: 'Cópia criada. Mude o nome e o que precisar.', toastUndo: false }); this.fade(); }); },
      removeModel: () => void this.run(async () => { await api.rpc('set_template_deleted', { p_id: s.mid, p_deleted: true }); clearTimeout(this.draftT); await this.reload(); this.setState({ deleted: curModel ?? null, screen: 'modelos', prev: 'ficha', picking: false, tipUid: null, toast: '' }); this.toTop(); }), deletedText: s.deleted ? `Modelo "${s.deleted.name}" apagado.` : '',
      undoDelete: () => { const m = s.deleted; if (m) void this.run(async () => { await api.rpc('set_template_deleted', { p_id: m.id, p_deleted: false }); await this.reload(); this.setState({ deleted: null }); }, { 23505: 'Já existe outro modelo com esse nome.' }); },
      canStart, canUseBasico: canStart && !!basico && filled(basico), useBasico: () => basico && applyModel(basico.days, 'Treino Básico copiado. Ajuste o que precisar.'), sources, canName: isModel && !isBasico, mname: s.mname, mdesc: s.mdesc, nameErr: s.nameErr, nameBorder: s.nameErr ? 'var(--red)' : 'var(--line)', setMname: (e: Event) => { this.setState({ mname: val(e).slice(0, 60), nameErr: '' }); this.draftSoon(); }, setMdesc: (e: Event) => { this.setState({ mdesc: val(e).slice(0, 120) }); this.draftSoon(); },
      canSaveAs: !isModel && !planEmpty && !s.picking, saveAsOpen: s.saOpen, saveAsClosed: !s.saOpen, openSaveAs: () => settle({ saOpen: true, saErr: '', toast: '' }), closeSaveAs: () => this.setState({ saOpen: false, saName: '', saErr: '' }), saName: s.saName, setSaName: (e: Event) => this.setState({ saName: val(e).slice(0, 60), saErr: '' }), saErr: s.saErr,
      confirmSaveAs: () => { const name = s.saName.trim(), err = nameError(models, name, null); if (err) { this.setState({ saErr: err }); return; } this.newModel(name, '', this.noTips(plan.days), () => { this.setState({ saOpen: false, saName: '', saErr: '', toast: `Salvo em Modelos de treino como "${name}".`, toastUndo: false }); this.fade(); }); },
      head: isModel ? { title: s.mname.trim() || 'Novo modelo', sub: isBasico ? 'Modelo para alunos novos' : 'Modelo de treino', back: 'Modelos' } : { title: stu.name, sub: `${ageText(stu)} · ${stu.goal || 'Sem objetivo'}`, back: 'Alunos' }, noteText: isModel ? '' : stu.note, emptyText: isModel ? 'Adicione os exercícios do modelo.' : canStart ? 'Comece por um treino pronto ou monte do zero.' : 'Adicione os exercícios deste treino.',
      saveOff: saveOff || s.busy, save: this.save, saveBg: saveOff ? (isModel || hasPlan ? 'var(--oksoft)' : '#E4E0DA') : 'var(--red)', saveFg: saveOff ? (isModel || hasPlan ? 'var(--ok)' : 'var(--muted)') : '#FFFFFF', saveLabel: s.busy ? 'Salvando…' : isModel ? (saveOff ? '✓ Modelo salvo' : 'Salvar modelo') : saveOff && hasPlan ? '✓ Ficha enviada' : 'Salvar e enviar',
      tipText: s.tipText, setTipText: (e: Event) => this.setState({ tipText: val(e).slice(0, 300) }), confirmTip, cancelTip: () => this.setState({ tipUid: null, tipText: '' }), tipBtn: s.tipText.trim() ? 'Confirmar dica' : 'Ficar sem dica', tipKey: (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); confirmTip(); } if (e.key === 'Escape') this.setState({ tipUid: null, tipText: '' }); }, tipRef: this.focus, searchRef: this.focus, topRef: () => {},
      undo: () => { const w = this.withTip(this.state), back = w.hist.at(-1); if (!back) return; this.setState({ plan: back, hist: w.hist.slice(0, -1), day: Math.min(s.day, back.days.length - 1), flash: this.flashes(w, back), toast: '', newUid: null, tipUid: null, tipText: '', tipNew: null }); this.draftSoon(); }, cantUndo: !s.hist.length, undoOpacity: s.hist.length ? 1 : 0.45,
      tabs, canAddDay: plan.days.length < 5, addDay: () => { const w = this.withTip(this.state), p = clone(w.plan); p.days.push({ L: LETTERS[p.days.length], name: '', items: [] }); this.commit(w, p, { tipUid: null, tipText: '', day: p.days.length - 1, dayDir: 'e-fwd', picking: false }); }, canRemoveDay: plan.days.length > 1,
      removeDay: () => { const w = this.withTip(this.state), p = clone(w.plan); p.days.splice(day, 1); p.days.forEach((x, i) => { x.L = LETTERS[i]; }); this.commit(w, p, { tipUid: null, tipText: '', day: Math.max(0, day - 1), dayDir: 'e-back', toast: `Treino ${cur.L} apagado.` }); }, cur: { L: cur.L, name: cur.name }, setDayName: (e: Event) => { const p = clone(plan); p.days[day].name = val(e).slice(0, 40); this.setState({ plan: p }); this.draftSoon(); },
      dayEnter: s.dayDir, dayEmpty: !cur.items.length, dayHasItems: cur.items.length > 0, rows, picking: s.picking, notPicking: !s.picking, openPick: () => { this.want = true; settle({ picking: true, pq: '', pg: 'Todos', toast: '', copyOpen: false }); this.toTop(); }, closePick: () => { this.setState({ picking: false, dayDir: 'e-back', toast: '' }); this.toTop(); }, doneLabel: `Pronto · ${count(cur.items.length, 'exercício', 'exercícios')}`, noPick: !pickList.length, pq: s.pq, setPq: (e: Event) => this.setState({ pq: val(e) }),
      groupChips: ['Todos', ...ALL_GROUPS].map((g) => ({ label: groupName(g), pick: () => this.setState({ pg: g }), ...chip(s.pg === g) })), pickList, toggleCopy: () => this.setState({ copyOpen: !s.copyOpen }), copyOpen: canStart && s.copyOpen, toast: s.toast, toastUndo: s.toastUndo,
      dayLetters: plan.days.map((x) => x.L).join(' + '), grand: spread(sums.reduce((a, o) => a + o.lo, 0), sums.reduce((a, o) => a + o.hi, 0)), grandSets: gs, groups, noneText: gs ? GROUPS.filter((g) => !To.G[g]).map(groupName).join(', ') : '', left: To.left, hasLeft: To.left.length > 0, leftCount: To.left.length,
    };
  }
  loadChart(h: { date: string; kg: number }[], W: number, top: number, bottom: number) {
    const ks = h.map((x) => x.kg), mn = Math.min(...ks), mx = Math.max(...ks), pad = 30, dots = h.map((x, i) => { const y = Math.round(mx === mn ? (top + bottom) / 2 : bottom - ((x.kg - mn) / (mx - mn)) * (bottom - top)); return { x: Math.round(h.length === 1 ? W / 2 : pad + (i * (W - 2 * pad)) / (h.length - 1)), y, ty: y - 16, k: x.kg, d: x.date }; });
    return { dots, pts: dots.map((p) => `${p.x},${p.y}`).join(' '), aria: 'Peso por data: ' + h.map((x) => `${x.date}, ${x.kg} quilos`).join('; ') };
  }

  render() {
    const s = this.state, field = 'height: 52px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 0 16px; font-size: 18px; width: 100%; box-sizing: border-box', big = 'height: 52px; padding: 0 22px; border-radius: 12px; border: none; background: var(--red); color: #FFFFFF; font-weight: 700; font-size: 18px';
    if (s.d) { const v = this.vals(); return <div class="pf">{v.warn && <div role="alert" class="aviso">{v.warn}</div>}{v.mustChange && <div role="alert" class="aviso">Antes de começar, crie a sua senha. Só você vai saber qual é.</div>}{SCREENS.map((Tela, i) => <Tela key={i} v={v} />)}</div>; }
    return (
      <div class="pf porta">
        {s.screen === 'carregando' && <p role="status">Abrindo o painel…</p>}
        {s.screen === 'semrede' && <div role="alert" class="caixa"><p>Sem internet. Confira a conexão.</p><button style={big} onClick={() => { this.setState({ screen: 'carregando' }); void this.start(); }}>Tentar de novo</button></div>}
        {s.screen === 'login' && (
          <form class="caixa" onSubmit={this.submitLogin}>
            <div style="font-weight: 700; font-size: 26px">STUDIO <span style="color: var(--redtext)">FITNESS</span></div>
            <h1 style="margin: 0; font-size: 30px; line-height: 1.15">Painel do professor</h1>
            <label for="pf-user"><b>Usuário</b><input id="pf-user" value={s.user} onInput={(e) => this.setState({ user: val(e), loginErr: '' })} autocomplete="username" autocapitalize="none" spellcheck={false} style={field} /></label>
            <label for="pf-pass"><b>Senha</b><input id="pf-pass" type="password" value={s.pass} onInput={(e) => this.setState({ pass: val(e), loginErr: '' })} autocomplete="current-password" style={field} /></label>
            <label class="ficar"><input type="checkbox" checked={s.stay} onChange={() => this.setState({ stay: !s.stay })} /> Continuar conectado. Marque só se o aparelho for seu.</label>
            {s.loginErr && <div role="alert" style="color: var(--redtext); font-weight: 700">{s.loginErr}</div>}
            <button type="submit" style={big}>{s.busy ? 'Entrando…' : 'Entrar'}</button>
            <p style="margin: 0; color: var(--muted)">Esqueceu a senha? O dono da academia cria uma nova para você.</p>
          </form>
        )}
      </div>
    );
  }
}
