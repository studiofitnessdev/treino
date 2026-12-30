// What the student app does. The screens are in telas.tsx.
import { Component } from 'preact';
import { animation, ApiError, makeApi, still, whatsapp } from '../comum/api';
import { count, dm, gymDay, level, minutes, MONTHS, MUSCLE, nextDay, range, repsShort, repsText, time, timeShort, uuid, WEEKDAYS, type Kind } from '../comum/treino';
import { figure } from './boneco';
import * as T from './telas';

export interface Item {
  id: number; exercise_id: string; exercise: string; group: string; media: boolean; uses_weight: boolean;
  sets: number; kind: Kind; reps_min: number | null; reps_max: number | null; seconds: number | null; rest_s: number; technique: string; tip: string | null;
}
interface Day { id: number; label: string; name: string; items: Item[] }
interface Me { id: string; role: string; name: string; username: string; figure: string; active: boolean; temp_password: boolean }
interface Done { id: string; day: string; day_id: number; label: string; plan_id: number }
interface Data {
  today: string; me: Me; whatsapp: string | null; plan: { id: number; days: Day[] } | null; sessions: Done[];
  open: { id: string; day_id: number; started_at: string; sets: Record<string, number>; weights: Record<string, number> }[];
  weights: Record<string, { day: string; kg: number }[]>;
}
/** One workout being done now. Lives on the phone until the server confirms it. */
interface Prog { id: string; started: string; on: string; sets: Record<string, number>; kg: Record<string, number>; ex: number }
interface Out { user: string; tries: number; label: string; plan: number; body: { p_id: string; p_day: number; p_started: string; p_finished: string | null; p_sets: Record<string, number>; p_weights: Record<string, number>; p_feel: string | null } }
type Screen = 'carregando' | 'semrede' | 'login' | 'pausado' | 'home' | 'exercise' | 'rest' | 'done' | 'swap' | 'plans' | 'detail' | 'calendar' | 'ajustes' | 'senha';
interface Look { theme: string; size: string }

const api = makeApi('treino-aluno');
const K = { data: 'treino-aluno:dados', prog: 'treino-aluno:andamento', out: 'treino-aluno:enviar', look: 'treino-aluno:aparencia', stay: 'treino-aluno:ficar' };
const shared = () => localStorage.getItem(K.stay) === 'nao'; // "Continuar conectado" off: nothing stays after closing
const read = <X,>(k: string, or: X): X => {
  try { return JSON.parse((shared() && k !== K.out && k !== K.look ? sessionStorage : localStorage).getItem(k) ?? '') as X; } catch { return or; }
};
const write = (k: string, v: unknown) => {
  try { (shared() && k !== K.out && k !== K.look ? sessionStorage : localStorage).setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked: the app still works online */ }
};
const forget = () => [K.data, K.prog].forEach((k) => (localStorage.removeItem(k), sessionStorage.removeItem(k)));

const NOTHING: Item = { id: 0, exercise_id: '', exercise: '', group: '', media: false, uses_weight: false, sets: 1, kind: 'reps', reps_min: 1, reps_max: 1, seconds: null, rest_s: 0, technique: 'Normal', tip: null };
const NO_DAY: Day = { id: 0, label: '', name: '', items: [NOTHING] };

interface State {
  screen: Screen; data: Data | null; prog: Record<number, Prog>; cur: number | null; tab: number; detailIdx: number;
  user: string; pass: string; loginErr: string; busy: boolean; showPass: boolean; forgot: boolean; stay: boolean; wa: string | null;
  restLeft: number; restTotal: number; afterRest: 'set' | 'next'; nextIdx: number;
  last: { out: Out; day: Day } | null; feel: string | null; confirmEnd: boolean; sheetOut: boolean;
  monthBack: number; askOut: boolean; first: boolean; pw: string; pwErr: string; cp: string; cpErr: string; saved: boolean; look: Look; kgTick: number; tabTick: number; unsent: number; refused: number;
}
export type V = ReturnType<App['vals']>;

/** In the order they sit on the page: a list of modules comes out in alphabetical order. */
const SCREENS = [T.Entrar, T.AcessoPausado, T.Hoje, T.Exercicio, T.TrocarExercicio, T.Descanso, T.Concluido, T.MeusTreinos, T.DetalheDoExercicio, T.Frequencia, T.Ajustes, T.MinhaSenha, T.MenuInferior, T.TerminarAgora];

export class App extends Component<object, State> {
  state: State = {
    screen: 'carregando', data: null, prog: {}, cur: null, tab: 0, detailIdx: 0, user: '', pass: '', loginErr: '', busy: false, showPass: false, forgot: false, stay: true, wa: null,
    restLeft: 0, restTotal: 1, afterRest: 'set', nextIdx: 0, last: null, feel: null, confirmEnd: false, sheetOut: false, monthBack: 0, askOut: false,
    first: false, pw: '', pwErr: '', cp: '', cpErr: '', saved: false, look: read<Look>(K.look, { theme: 'claro', size: 'normal' }), kgTick: 0, tabTick: 0, unsent: 0, refused: 0,
  };
  private timer = 0; private hold = 0; private holdRepeat = 0; private held = false; private sheet = 0; private end = 0; private tapAt = 0;
  private scr: Screen | null = null; private exSeen = 0; private dir = 'fade'; private exA = ''; private exEl: HTMLElement | null = null;
  private sending: Promise<void> | null = null; private warm = ''; private lock: { release(): Promise<void> } | null = null;

  componentDidMount() {
    addEventListener('online', this.wake); document.addEventListener('visibilitychange', this.wake); addEventListener('popstate', this.back);
    const data = read<Data | null>(K.data, null);
    if (!api.hasLogin()) { this.setState({ screen: 'login' }); this.contact(); return; }
    if (data?.me.active) this.setState({ screen: 'home', data, ...this.saved(data) });
    void this.load();
  }
  componentWillUnmount() { clearInterval(this.timer); this.holdStop(); clearTimeout(this.sheet); }
  componentDidUpdate(_: object, old: State) {
    const s = this.state;
    if (s.prog !== old.prog || s.cur !== old.cur) write(K.prog, { user: s.data?.me.id, prog: s.prog, cur: s.cur });
    if (s.data !== old.data && s.data) write(K.data, s.data);
    if (s.screen !== old.screen) {
      const root = (x: Screen) => ['carregando', 'semrede', 'login', 'pausado', 'home'].includes(x);
      if (!root(s.screen) && root(old.screen)) history.pushState({ app: 1 }, '');
      void this.keepAwake(s.screen === 'exercise' || s.screen === 'rest');
    }
    if (s.cur !== null && (s.screen === 'exercise' || s.screen === 'rest')) { // the next animation is ready before it is needed
      const day = this.day(), p = s.prog[day.id], n = p && this.nextAfter(day, p), it = n === null || n === undefined ? null : day.items[n];
      if (it?.media && it.exercise_id !== this.warm) { this.warm = it.exercise_id; new Image().src = animation(it.exercise_id); }
    }
  }

  // The phone's back button does what "Voltar" does, instead of closing the app.
  back = () => {
    const s = this.state, to = ({ exercise: 'home', rest: 'exercise', swap: 'exercise', detail: 'plans', senha: s.first ? 'home' : 'ajustes', plans: 'home', calendar: 'home', ajustes: 'home', done: 'home' } as Partial<Record<Screen, Screen>>)[s.screen];
    if (!to) return;
    if (s.confirmEnd) { history.pushState({ app: 1 }, ''); this.setState({ confirmEnd: false }); return; }
    if (s.screen === 'rest') { history.pushState({ app: 1 }, ''); this.endRestNow(); return; }
    if (to !== 'home') history.pushState({ app: 1 }, '');
    this.setState({ screen: to, first: false });
  };
  wake = () => { if (document.visibilityState === 'visible' && api.hasLogin() && this.state.data) { void this.load(); void this.keepAwake(['exercise', 'rest'].includes(this.state.screen)); } };
  async keepAwake(on: boolean) {
    try {
      if (on && !this.lock) this.lock = await navigator.wakeLock.request('screen');
      else if (!on && this.lock) { await this.lock.release(); this.lock = null; }
      else if (on) { this.lock = await navigator.wakeLock.request('screen'); }
    } catch { this.lock = null; /* older phones: the screen just sleeps as usual */ }
  }
  contact() { api.open<string | null>('gym_contact').then((wa) => this.setState({ wa })).catch(() => {}); }

  // ---------------------------------------------------------------- data
  /** Today's unfinished workouts saved on this phone, only if they belong to this person. */
  saved(data: Data): Pick<State, 'prog' | 'cur' | 'tab'> {
    const p = read<{ user?: string; prog: Record<number, Prog>; cur: number | null }>(K.prog, { prog: {}, cur: null }), days = data.plan?.days ?? [], prog: Record<number, Prog> = {};
    if (p.user === data.me.id) for (const [id, x] of Object.entries(p.prog)) if (x.on === gymDay() && days.some((d) => d.id === +id)) prog[+id] = x;
    const cur = p.cur !== null && prog[p.cur] ? p.cur : null;
    return { prog, cur, tab: this.dayIndex(data, prog, cur) };
  }
  async load() {
    try {
      // State set a moment ago isn't readable yet, so ask the phone who this is.
      const who = this.state.data?.me.id ?? read<Data | null>(K.data, null)?.me.id;
      if (who) await this.flush(who);
      let fresh = await api.rpc<Data>('my_app');
      if (fresh.me?.active && fresh.me.id !== who && this.waiting(fresh.me.id).length) { await this.flush(fresh.me.id); fresh = await api.rpc<Data>('my_app'); }
      if (!fresh.me) throw new ApiError('saiu', 'Entre de novo');
      if (fresh.me.role !== 'student') { await api.logout(); forget(); this.setState({ screen: 'login', data: null, loginErr: 'Esta conta é de professor. Entre pelo painel dos professores.' }); return; }
      if (!fresh.me.active) { forget(); clearInterval(this.timer); this.setState({ screen: 'pausado', data: fresh, prog: {}, cur: null, wa: fresh.whatsapp }); return; }
      const s = this.state, starting = !s.data || s.data.me.id !== fresh.me.id || ['carregando', 'semrede', 'login', 'pausado'].includes(s.screen);
      const base = starting ? this.saved(fresh) : { prog: s.prog, cur: s.cur, tab: s.tab };
      // A plan sent in the middle of a workout waits until the workout ends.
      if (base.cur !== null && s.data?.plan && fresh.plan?.id !== s.data.plan.id) fresh.plan = s.data.plan;
      const waiting = read<Record<string, Out>>(K.out, {}), prog: Record<number, Prog> = {};
      for (const [id, p] of Object.entries(base.prog)) if (p.on === gymDay() && fresh.plan?.days.some((d) => d.id === +id)) prog[+id] = p;
      for (const o of fresh.open) if (!prog[o.day_id] && !waiting[o.id]?.body.p_finished && fresh.plan?.days.some((d) => d.id === o.day_id)) prog[o.day_id] = { id: o.id, started: o.started_at, on: fresh.today, sets: o.sets, kg: o.weights, ex: 0 };
      const cur = base.cur !== null && prog[base.cur] ? base.cur : null, days = fresh.plan?.days.length ?? 0;
      this.setState({ data: fresh, wa: fresh.whatsapp, prog, cur, tab: starting || base.tab >= days ? this.dayIndex(fresh, prog, cur) : base.tab, ...(starting ? { screen: fresh.me.temp_password && s.screen === 'login' ? 'senha' : 'home', first: fresh.me.temp_password && s.screen === 'login' } : {}) });
    } catch (e) {
      if (e instanceof ApiError && e.kind === 'saiu') { await api.logout(); forget(); clearInterval(this.timer); this.setState({ screen: 'login', data: null, prog: {}, cur: null }); this.contact(); }
      else if (!this.state.data) this.setState({ screen: 'semrede' });
    }
  }
  /** Finished workouts: what the server knows plus what is still waiting on this phone. */
  sessions(data: Data | null): Done[] {
    if (!data) return [];
    const wait = Object.values(read<Record<string, Out>>(K.out, {})).filter((o) => o.user === data.me.id && o.body.p_finished && !data.sessions.some((x) => x.id === o.body.p_id));
    return [...data.sessions, ...wait.map((o) => ({ id: o.body.p_id, day: gymDay(o.body.p_started), day_id: o.body.p_day, label: o.label, plan_id: o.plan }))];
  }
  dayIndex(data: Data | null, prog: Record<number, Prog>, cur: number | null): number {
    const days = data?.plan?.days ?? [];
    const going = cur ?? Object.entries(prog).sort((a, b) => b[1].started.localeCompare(a[1].started))[0]?.[0];
    if (going !== undefined) { const i = days.findIndex((d) => d.id === +going); if (i >= 0) return i; }
    return nextDay(days.map((d) => d.label), this.sessions(data).at(-1)?.label ?? null);
  }
  /** Written on the phone first, then sent. Sending twice is fine: the server never counts a workout twice. */
  save(day: Day, p: Prog, finished: string | null, feel: string | null): Out {
    const kg: Record<string, number> = {};
    for (const it of day.items) if (it.uses_weight && p.sets[it.id] && this.kgOf(it, p) > 0) kg[it.exercise_id] = this.kgOf(it, p);
    const o: Out = { user: this.state.data!.me.id, tries: 0, label: day.label, plan: this.state.data!.plan!.id, body: { p_id: p.id, p_day: day.id, p_started: p.started, p_finished: finished, p_sets: p.sets, p_weights: kg, p_feel: feel } };
    write(K.out, { ...read<Record<string, Out>>(K.out, {}), [p.id]: o });
    if (!navigator.onLine) this.countWaiting(o.user);
    void this.flush(o.user);
    return o;
  }
  waiting(user: string) { return Object.values(read<Record<string, Out>>(K.out, {})).filter((o) => o.user === user); }
  flush(user: string): Promise<void> { return (this.sending ??= this.sendAll(user).finally(() => { this.sending = null; this.countWaiting(user); })); }
  /** Counted from the phone's own list, never from how a send attempt is going: one can take half a minute to give up. */
  countWaiting(user: string) { const w = this.waiting(user), refused = w.filter((o) => o.tries >= 5).length; this.setState({ unsent: w.length - refused, refused }); }
  /** Each workout gets one try per round. Only data the server calls invalid is ever given up on, after 5 rounds. */
  private async sendAll(user: string) {
    const tried = new Set<string>();
    for (;;) {
      const next = this.waiting(user).find((o) => o.tries < 5 && !tried.has(JSON.stringify(o.body)));
      if (!next) return;
      const sent = JSON.stringify(next.body);
      tried.add(sent);
      try {
        await api.rpc('save_session', next.body);
        if (next.body.p_finished) this.setState((s) => (s.data && !s.data.sessions.some((x) => x.id === next.body.p_id) ? { data: { ...s.data, sessions: [...s.data.sessions, { id: next.body.p_id, day: gymDay(next.body.p_started), day_id: next.body.p_day, label: next.label, plan_id: next.plan }] } } : null));
        const now = read<Record<string, Out>>(K.out, {});
        if (JSON.stringify(now[next.body.p_id]?.body) === sent) delete now[next.body.p_id]; // unless another set was marked meanwhile
        write(K.out, now);
      } catch (e) {
        if (!(e instanceof ApiError) || e.kind === 'offline' || e.kind === 'saiu') return; // stays here, goes next time
        if (e.kind === 'negado') continue; // access paused: it waits until the gym opens it again
        const now = read<Record<string, Out>>(K.out, {});
        if (now[next.body.p_id]) now[next.body.p_id].tries++;
        write(K.out, now);
      }
    }
  }

  // ---------------------------------------------------------------- small helpers
  calm() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  /** An accidental double tap doesn't mark two sets or skip the rest. */
  twice() { const n = Date.now(); if (n - this.tapAt < 450) return true; this.tapAt = n; return false; }
  history(it: Item) { return (this.state.data?.weights[it.exercise_id] ?? []).slice(-6); }
  lastKg(it: Item) { const before = this.history(it); return before.at(-1)?.kg ?? 0; }
  kgOf(it: Item, p: Prog | undefined) { return p?.kg[it.exercise_id] ?? this.lastKg(it); }
  today() { const s = this.state, days = s.data?.plan?.days ?? []; return days[this.dayIndex(s.data, s.prog, s.cur)] ?? NO_DAY; }
  day() { const s = this.state; return s.data?.plan?.days.find((d) => d.id === s.cur) ?? this.today(); }
  isDone(it: Item, p: Prog | undefined) { return (p?.sets[it.id] ?? 0) >= it.sets; }
  /** Always builds on the newest state, even when two changes happen in the same tap. */
  change(id: number, f: (p: Prog) => Prog): Prog {
    let p!: Prog;
    this.setState((s) => { p = f(s.prog[id]); return { prog: { ...s.prog, [id]: p } }; });
    return p;
  }

  bump(d: number) {
    const day = this.day(), p = this.state.prog[day.id], it = day.items[p?.ex ?? 0];
    if (!p) return;
    this.change(day.id, (x) => ({ ...x, kg: { ...x.kg, [it.exercise_id]: Math.min(999, Math.max(0, this.kgOf(it, x) + d)) } }));
    this.setState((s) => ({ kgTick: s.kgTick + 1 }));
  }
  holdStop = () => { clearTimeout(this.hold); clearInterval(this.holdRepeat); };
  weightBtn(d: number) {
    return {
      tap: () => { if (this.held) { this.held = false; return; } this.bump(d); },
      down: () => { this.holdStop(); this.held = false; this.hold = window.setTimeout(() => { this.held = true; this.bump(d); this.holdRepeat = window.setInterval(() => this.bump(d), 110); }, 420); },
    };
  }

  // ---------------------------------------------------------------- the workout
  startDay(i: number) {
    const day = this.state.data?.plan?.days[i];
    if (!day) return;
    const old = this.state.prog[day.id], first = day.items.findIndex((x) => !this.isDone(x, old));
    const p: Prog = old ? { ...old, ex: this.isDone(day.items[old.ex], old) ? Math.max(0, first) : old.ex } : { id: uuid(), started: new Date().toISOString(), on: gymDay(), sets: {}, kg: {}, ex: 0 };
    this.setState((s) => ({ prog: { ...s.prog, [day.id]: p }, cur: day.id, tab: i, screen: 'exercise' }));
  }
  startRest(secs: number, after: 'set' | 'next', nextIdx: number) {
    this.end = Date.now() + secs * 1000;
    this.setState({ screen: 'rest', restLeft: secs, restTotal: secs, afterRest: after, nextIdx });
    clearInterval(this.timer);
    this.timer = window.setInterval(() => { // counts by the clock: still right after the phone sleeps
      if (this.state.screen !== 'rest') { clearInterval(this.timer); return; }
      const left = Math.ceil((this.end - Date.now()) / 1000);
      if (left <= 0) { navigator.vibrate?.([200, 100, 200]); this.endRestNow(); } else if (left !== this.state.restLeft) this.setState({ restLeft: left });
    }, 250);
  }
  endRestNow() {
    clearInterval(this.timer);
    if (this.state.afterRest === 'next') this.change(this.day().id, (p) => ({ ...p, ex: this.state.nextIdx }));
    this.setState({ screen: 'exercise' });
  }
  /** Next exercise not done yet: forward first, then the ones skipped. */
  nextAfter(day: Day, p: Prog): number | null {
    const left = day.items.map((_, i) => i).filter((i) => i !== p.ex && !this.isDone(day.items[i], p));
    return left.find((i) => i > p.ex) ?? left[0] ?? null;
  }
  mark(all: boolean) {
    if (this.twice()) return;
    const day = this.day(), old = this.state.prog[day.id], it = day.items[old.ex], n = all ? it.sets : (old.sets[it.id] ?? 0) + 1;
    const p = this.change(day.id, (x) => ({ ...x, sets: { ...x.sets, [it.id]: Math.min(it.sets, n) } }));
    const nx = this.nextAfter(day, p);
    if (n >= it.sets && nx === null) { this.finish(day, p); return; }
    this.save(day, p, null, null);
    if (n < it.sets) { if (it.rest_s) this.startRest(it.rest_s, 'set', 0); return; }
    if (it.rest_s && !all) this.startRest(it.rest_s, 'next', nx!); else this.change(day.id, (x) => ({ ...x, ex: nx! }));
  }
  finish(day: Day, p: Prog) {
    clearInterval(this.timer);
    const out = this.save(day, p, new Date().toISOString(), null), prog = { ...this.state.prog };
    delete prog[day.id];
    // Today's weights show on the chart at once.
    const data = this.state.data!, weights = { ...data.weights }, today = gymDay();
    for (const [ex, kg] of Object.entries(out.body.p_weights)) weights[ex] = [...(weights[ex] ?? []).filter((h) => h.day !== today), { day: today, kg }];
    this.setState({ data: { ...data, weights }, screen: 'done', prog, cur: null, last: { out, day }, feel: null, confirmEnd: false, sheetOut: false, tab: this.dayIndex(data, prog, null) });
  }

  // ---------------------------------------------------------------- account
  submitLogin = async (e: Event) => {
    e.preventDefault();
    const s = this.state;
    if (s.busy) return;
    if (!s.user.trim() || !s.pass) { this.setState({ loginErr: 'Escreva o usuário e a senha.' }); return; }
    this.setState({ busy: true, loginErr: '' });
    const err = await api.login(s.user, s.pass, s.stay);
    if (err) { this.setState({ busy: false, loginErr: err }); return; }
    await this.load();
    this.setState({ busy: false, user: '', pass: '', showPass: false });
  };
  async leave() { if (this.state.data) await Promise.race([this.flush(this.state.data.me.id), new Promise((ok) => setTimeout(ok, 5000))]); clearInterval(this.timer); await api.logout(); forget(); this.setState({ screen: 'login', data: null, prog: {}, cur: null, last: null, user: '', pass: '', askOut: false, loginErr: '' }); }
  savePw = async (e: Event) => {
    e.preventDefault();
    const s = this.state;
    if (s.busy) return;
    if (s.pw.length < 6 || (!s.first && !s.cp)) { this.setState({ pwErr: s.pw.length < 6 ? 'curta' : '', cpErr: !s.first && !s.cp ? 'vazia' : '' }); return; }
    this.setState({ busy: true });
    try {
      const r = await api.rpc<string>('change_my_password', { p_current: s.first ? null : s.cp, p_new: s.pw });
      if (r === 'ok') this.setState((x) => ({ screen: x.first ? 'home' : 'ajustes', saved: !x.first, first: false, pw: '', cp: '', pwErr: '', cpErr: '', showPass: false, data: x.data && { ...x.data, me: { ...x.data.me, temp_password: false } } }));
      else if (r === 'errada' || r === 'espere') this.setState(s.first ? { first: false, cpErr: r } : { cpErr: r });
      else this.setState({ pwErr: r });
    } catch (x) { if (x instanceof ApiError && x.kind === 'saiu') void this.load(); else this.setState({ pwErr: 'rede' }); }
    this.setState({ busy: false });
  };
  setLook(l: Partial<Look>) { const look = { ...this.state.look, ...l }; write(K.look, look); this.setState({ look, saved: false }); }

  // ---------------------------------------------------------------- what the screens show
  dirFor(from: Screen | null, to: Screen, exChanged: boolean): string {
    const rank: Partial<Record<Screen, number>> = { login: 0, home: 1, ajustes: 5, senha: 6, plans: 2, detail: 3, calendar: 4 };
    if (!from) return 'fade';
    if (from === 'rest' && to === 'exercise' && exChanged) return 'fwd';
    if (to === 'rest' || from === 'rest' || to === 'login' || from === 'login' || from === 'done') return 'fade';
    if (to === 'done' || to === 'swap') return 'up';
    if (to === 'exercise') return from === 'swap' ? (exChanged ? 'fwd' : 'back') : 'up';
    if (from === 'exercise' || from === 'swap') return 'back';
    return (rank[to] ?? 0) > (rank[from] ?? 0) ? 'fwd' : 'back';
  }
  loadChart(list: { day: string; kg: number }[], W: number, top: number, bottom: number) {
    const ks = list.map((x) => x.kg), mn = Math.min(...ks), mx = Math.max(...ks), pad = 30;
    const dots = list.map((x, i) => {
      const y = Math.round(mx === mn ? (top + bottom) / 2 : bottom - ((x.kg - mn) / (mx - mn)) * (bottom - top));
      return { x: Math.round(list.length === 1 ? W / 2 : pad + (i * (W - 2 * pad)) / (list.length - 1)), y, ty: y - 16, k: x.kg, d: dm(x.day) };
    });
    return { dots, pts: dots.map((p) => `${p.x},${p.y}`).join(' '), aria: 'Peso por data: ' + list.map((x) => `${dm(x.day)}, ${x.kg} quilos`).join('; ') };
  }

  vals() {
    const s = this.state, data = s.data, days = data?.plan?.days ?? [], day = this.day(), prog = s.prog[day.id], list = day.items;
    const exIdx = Math.min(prog?.ex ?? 0, list.length - 1), e = list[exIdx], sets = prog?.sets ?? {}, setsDone = sets[e.id] ?? 0;
    if (s.screen !== this.scr) { this.dir = this.dirFor(this.scr, s.screen, exIdx !== this.exSeen); this.scr = s.screen; this.exA = ''; }
    else if (s.screen === 'exercise' && exIdx !== this.exSeen) { this.exA = this.exA === 'e-fwd' ? 'e-fwd2' : 'e-fwd'; if (this.exEl) this.exEl.scrollTop = 0; }
    this.exSeen = exIdx;

    const go = (screen: Screen) => () => { clearInterval(this.timer); this.setState({ screen, askOut: false, monthBack: 0, saved: false, first: false, pw: '', pwErr: '', cp: '', cpErr: '', showPass: false }); };
    const ord = (n: number) => `${n}ª`, title = (d: Day) => `Treino ${d.label}`, pic = (x: Item, moving = false) => (x.media ? (moving ? animation : still)(x.exercise_id) : '');
    const imgFail = (ev: Event) => { const el = ev.target as HTMLImageElement; if (el.src.includes('/exercises/')) el.src = el.src.replace('/exercises/', '/thumbs/'); else el.style.visibility = 'hidden'; };
    const img = (x: Item, moving = false) => ({ name: x.exercise, img: pic(x, moving), hasImg: x.media, noImg: !x.media });
    const info = (x: Item) => `${x.sets} × ${repsText(x)}`, repsLabel = (x: Item) => (x.kind === 'tempo' ? 'Tempo' : 'Repetições'), rest = (x: Item) => (x.rest_s ? timeShort(x.rest_s) : '—');
    const others = list.map((_, i) => i).filter((i) => i !== exIdx && !this.isDone(list[i], prog));
    const doneN = list.filter((x) => this.isDone(x, prog)).length, setsNow = Object.values(sets).reduce((a, n) => a + n, 0);
    const kg = this.kgOf(e, prog), before = this.lastKg(e);

    const today = gymDay(), [ty, tm, td] = today.split('-').map(Number), hour = new Date().getHours();
    const all = this.sessions(data), inMonth = (m: string) => all.filter((x) => x.day.startsWith(m)).length;
    const m0 = new Date(ty, tm - 1 - s.monthBack, 1), my = m0.getFullYear(), mm = m0.getMonth(), mk0 = `${my}-${String(mm + 1).padStart(2, '0')}`, trained = new Set(all.filter((x) => x.day.startsWith(mk0)).map((x) => +x.day.slice(8)));
    const cells: { label: string; style: string }[] = Array.from({ length: m0.getDay() }, () => ({ label: '', style: '' }));
    for (let d = 1; d <= new Date(my, mm + 1, 0).getDate(); d++) cells.push({ label: String(d), style: (trained.has(d) ? 'background: var(--red); color: #fff;' : 'color: var(--text);') + (s.monthBack === 0 && d === td ? ' border: 3px solid var(--text);' : '') });

    const nextIt = s.afterRest === 'next' ? (list[s.nextIdx] ?? e) : e, lastSet = setsDone + 1 >= e.sets;
    const navItem = (on: boolean) => ({ fg: on ? 'var(--redtext)' : 'var(--muted)', bg: on ? 'var(--redsoft)' : 'transparent', cur: (on ? 'page' : 'false') as 'page' | 'false' });
    const nh = navItem(s.screen === 'home'), np = navItem(s.screen === 'plans' || s.screen === 'detail'), nc = navItem(s.screen === 'calendar');
    const suggested = this.dayIndex(data, s.prog, s.cur), tabDay = days[Math.min(s.tab, Math.max(0, days.length - 1))] ?? NO_DAY, dx = tabDay.items[Math.min(s.detailIdx, tabDay.items.length - 1)], hist = this.history(dx);
    const gain = hist.length ? +(hist.at(-1)!.kg - hist[0].kg).toFixed(1) : 0, started = (d: Day) => Object.keys(s.prog[d.id]?.sets ?? {}).length > 0;

    // Finish screen: muscles light up from the lightest to the hardest worked.
    const lastDay = s.last?.day ?? NO_DAY, lastSets = s.last?.out.body.p_sets ?? {}, perM: Record<string, number> = {};
    for (const x of lastDay.items) { const m = MUSCLE[x.group], n = lastSets[x.id] ?? 0; if (m && n) perM[m] = (perM[m] ?? 0) + n; }
    const mLabel: Record<string, string> = { peito: 'Peito', costas: 'Costas', ombro: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps', antebraco: 'Antebraços', abd: 'Abdômen', quad: 'Frente das coxas', post: 'Atrás das coxas', gluteo: 'Glúteos', pant: 'Panturrilhas' };
    const heat = (n = 0) => ['var(--mz)', '#F4B4A9', '#E66B58', '#C8221F', '#8C1410'][level(n)], byMost = Object.keys(perM).sort((a, b) => perM[b] - perM[a]), asc = Object.keys(perM).sort((a, b) => perM[a] - perM[b]);
    const mc: Record<string, string> = {}, mk: Record<string, string> = {}, md: Record<string, number> = {};
    for (const k of Object.keys(mLabel)) { mc[k] = heat(perM[k]); mk[k] = perM[k] ? 'on' : ''; md[k] = perM[k] ? 450 + Math.min(asc.indexOf(k), 6) * 150 : 0; }
    const lastPop = 450 + Math.min(Math.max(asc.length - 1, 0), 6) * 150 + 450, top = byMost[0], strong = Object.values(perM).some((n) => n >= 5);
    const art: Record<string, [string, 0 | 1]> = { peito: ['o peito', 0], costas: ['as costas', 1], ombro: ['os ombros', 1], biceps: ['os bíceps', 1], triceps: ['os tríceps', 1], antebraco: ['os antebraços', 1], abd: ['o abdômen', 0], quad: ['a frente das coxas', 0], post: ['a parte de trás das coxas', 0], gluteo: ['os glúteos', 1], pant: ['as panturrilhas', 1] };
    const verbs = [['', ''], ['acordou', 'acordaram'], ['trabalhou bem', 'trabalharam bem'], ['esquentou', 'esquentaram'], ['pegou fogo', 'pegaram fogo']];
    const lastDone = lastDay.items.filter((x) => (lastSets[x.id] ?? 0) >= x.sets).length, full = lastDone >= lastDay.items.length, lastTotal = Object.values(lastSets).reduce((a, n) => a + n, 0), series = (n: number) => count(n, 'série', 'séries');
    const colors = ['#C8221F', '#F2B705', '#1E7A3B', '#2563EB', '#E66B58', '#8E5BD0'];

    const kind = data?.me.figure ?? 'mulher', dark = s.look.theme === 'escuro' || (s.look.theme === 'celular' && matchMedia('(prefers-color-scheme: dark)').matches), pwOk = s.pw.length >= 6 && !s.pwErr;
    const choice = (on: boolean) => ({ on, border: on ? 'var(--red)' : 'var(--line)', bg: on ? 'var(--redsoft)' : 'var(--card)', fg: on ? 'var(--redtext)' : 'var(--text)' });
    const pill = (on: boolean) => ({ on, border: on ? 'var(--red)' : 'var(--line)', bg: on ? 'var(--red)' : 'var(--card)', fg: on ? '#fff' : 'var(--text)' });
    const pwBad: Record<string, string> = { curta: 'Use pelo menos 6 letras ou números', longa: 'Essa é grande demais. Use até 70 letras.', facil: 'Essa é fácil de adivinhar. Escolha outra.', rede: 'Sem internet. Tente de novo.' };
    const cpBad: Record<string, string> = { vazia: 'Escreva a sua senha atual', errada: 'A senha atual não está certa', espere: 'Muitas tentativas. Espere 15 minutos.' };

    return {
      dark, rootClass: 'sf' + (dark ? ' escuro' : '') + (s.look.size === 'grande' ? ' grande' : ''), enter: 'e-' + this.dir, exAnim: this.exA, exRef: (el: HTMLElement | null) => { this.exEl = el; },
      imgFail, kgAnim: s.kgTick ? (s.kgTick % 2 ? 'bumpA' : 'bumpB') : '', rowsAnim: s.tabTick % 2 ? 'pi' : 'pi2',
      isLoading: s.screen === 'carregando', isNoNet: s.screen === 'semrede', retry: () => { this.setState({ screen: 'carregando' }); void this.load(); },
      isOff: s.screen === 'pausado', offBack: () => void this.leave(), isLogin: s.screen === 'login', isHome: s.screen === 'home', isEx: s.screen === 'exercise', isRest: s.screen === 'rest', isDone: s.screen === 'done', isSwap: s.screen === 'swap',
      isPlans: s.screen === 'plans', isDetail: s.screen === 'detail', isCal: s.screen === 'calendar', isSet: s.screen === 'ajustes', isPw: s.screen === 'senha', showNav: ['home', 'plans', 'detail', 'calendar'].includes(s.screen),
      noPlan: !days.length, hasPlan: days.length > 0, who: (data?.me.name ?? '').split(' ')[0], unsent: s.unsent, refused: s.refused,
      wa: { senha: whatsapp(s.wa, 'Oi! Esqueci minha senha do app de treino.'), voltar: whatsapp(s.wa, 'Oi! Quero voltar a treinar.'), treino: whatsapp(s.wa, 'Oi! Queria falar sobre o meu treino.') },

      user: s.user, pass: s.pass, loginErr: s.loginErr, busy: s.busy, setUser: (ev: Event) => this.setState({ user: (ev.target as HTMLInputElement).value, loginErr: '' }), setPass: (ev: Event) => this.setState({ pass: (ev.target as HTMLInputElement).value, loginErr: '' }),
      showPass: s.showPass, passType: (s.showPass ? 'text' : 'password') as 'password', // or text: the types only allow one at a time
      passLabel: s.showPass ? 'Ocultar' : 'Mostrar', togglePass: () => this.setState({ showPass: !s.showPass }),
      stay: s.stay, stayBg: s.stay ? 'var(--red)' : 'var(--card)', stayBorder: s.stay ? 'var(--red)' : 'var(--muted)', toggleStay: () => this.setState({ stay: !s.stay }),
      forgot: s.forgot, toggleForgot: () => this.setState({ forgot: !s.forgot }), submitLogin: this.submitLogin,
      logoutLabel: s.askOut ? (s.unsent + s.refused ? 'Falta enviar um treino. Sair mesmo assim?' : 'Toque de novo para sair') : 'Sair da conta', logout: () => { if (s.askOut) void this.leave(); else { if (data) this.countWaiting(data.me.id); this.setState({ askOut: true }); } },

      goSet: go('ajustes'), goPw: go('senha'), pwBack: go('ajustes'), saved: s.saved,
      sizes: ([['normal', 'Normal', 20], ['grande', 'Grande', 25]] as const).map(([k, label, px]) => ({ label, px, pick: () => this.setLook({ size: k }), ...choice(s.look.size === k) })),
      themes: ([['claro', 'Claro', '#FFFFFF', 'auto'], ['escuro', 'Escuro', '#161616', 'auto'], ['celular', 'Igual ao celular', 'linear-gradient(90deg, #FFFFFF 50%, #161616 50%)', '1 / -1']] as const).map(([k, label, sw, col]) => ({ label, sw, col, pick: () => this.setLook({ theme: k }), ...choice(s.look.theme === k) })),
      bd: figure(kind), bodies: ([['homem', 'Homem'], ['mulher', 'Mulher']] as const).map(([k, label]) => ({ label, pick: () => { if (!data) return; this.setState({ data: { ...data, me: { ...data.me, figure: k } }, saved: false }); api.rpc('set_my_figure', { p_figure: k }).catch(() => {}); }, ...choice(kind === k) })),

      isFirst: s.first, notFirst: !s.first, pwTop: s.first ? 22 : 0, pw: s.pw, pwOk, cp: s.cp, cpErr: !!s.cpErr, cpMsg: cpBad[s.cpErr] ?? '', cpBorder: s.cpErr ? 'var(--red)' : 'var(--line)',
      pwTitle: s.first ? 'Crie a sua senha' : 'Mudar minha senha', pwSub: s.first ? 'Troque a senha da recepção por uma fácil de você lembrar.' : 'Escolha uma senha fácil de você lembrar.',
      pwHint: s.pwErr ? pwBad[s.pwErr] : pwOk ? 'Boa! Pode salvar.' : pwBad.curta, pwColor: pwOk ? 'var(--ok)' : s.pwErr ? 'var(--redtext)' : 'var(--muted)', pwBorder: pwOk ? 'var(--ok)' : s.pwErr ? 'var(--red)' : 'var(--line)',
      setCp: (ev: Event) => this.setState({ cp: (ev.target as HTMLInputElement).value, cpErr: '' }), setPw: (ev: Event) => this.setState({ pw: (ev.target as HTMLInputElement).value, pwErr: '' }), savePw: this.savePw,
      tempPw: !!data?.me.temp_password, newPw: () => this.setState({ screen: 'senha', first: true, pw: '', pwErr: '' }), skipPw: () => this.setState({ screen: 'home', first: false, pw: '', pwErr: '' }),

      greeting: hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite', todayLabel: `Hoje é ${WEEKDAYS[new Date(ty, tm - 1, td).getDay()]}, ${td} de ${MONTHS[tm - 1]}.`,
      cur: { title: title(day), count: list.length, line: started(day) ? `${doneN} de ${list.length} exercícios feitos` : [day.name, `${minutes(list)} min`].filter(Boolean).join(' · '), thumbs: list.map((x) => img(x)) },
      startLabel: started(day) ? 'Continuar treino' : 'Começar treino', startWorkout: () => this.startDay(Math.max(0, days.indexOf(day))),
      monthLine: `${count(inMonth(today.slice(0, 7)), 'treino', 'treinos')} em ${MONTHS[tm - 1]}`, monthTitle: `${MONTHS[mm][0].toUpperCase()}${MONTHS[mm].slice(1)} de ${my}`, monthSub: count(inMonth(mk0), 'treino', 'treinos'),
      noPrev: s.monthBack >= 12, noNext: s.monthBack === 0, prevOp: s.monthBack >= 12 ? 0.35 : 1, nextOp: s.monthBack === 0 ? 0.35 : 1, prevMonth: () => this.setState({ monthBack: Math.min(12, s.monthBack + 1) }), nextMonth: () => this.setState({ monthBack: Math.max(0, s.monthBack - 1) }), cells,

      doneCount: doneN, segs: list.map((x, i) => ({ bg: this.isDone(x, prog) ? 'var(--ok)' : i === exIdx ? 'var(--red)' : 'var(--line)' })),
      ex: { ...img(e, true), sets: e.sets, repsLabel: repsLabel(e), repsShort: repsShort(e), hasLoad: e.uses_weight, restLabel: time(e.rest_s), restShort: rest(e), tip: e.tip ?? '', hasTip: !!e.tip, tech: e.technique, hasTech: e.technique !== 'Normal' },
      kg: String(kg).replace('.', ','), kgLabel: before && kg !== before ? `Peso · antes ${String(before).replace('.', ',')} kg` : 'Peso', wMinus: this.weightBtn(-1), wPlus: this.weightBtn(1), holdEnd: this.holdStop, noMenu: (ev: Event) => ev.preventDefault(),
      manySetsLeft: e.sets - setsDone > 1, canSwap: others.length > 0,
      dots: Array.from({ length: e.sets }, (_, i) => { const done = i < setsDone, now = i === setsDone; return { done, cls: done && i === setsDone - 1 ? 'pop' : '', label: ord(i + 1), border: done ? 'var(--ok)' : now ? 'var(--text)' : 'var(--line)', bg: done ? 'var(--ok)' : 'transparent', fg: done ? '#fff' : now ? 'var(--text)' : 'var(--muted)' }; }),
      setsAria: `${setsDone} de ${e.sets} séries feitas`, setBtn: lastSet && !others.length ? 'Terminar treino' : `Terminei a ${ord(setsDone + 1)} série`, finishSet: () => this.mark(false), finishAll: () => this.mark(true),
      goSwap: () => this.setState({ screen: 'swap' }), backToEx: () => this.setState({ screen: 'exercise' }),
      swapRows: others.map((i, n) => ({ ...img(list[i]), delay: Math.min(n * 25, 100), info: info(list[i]) + (sets[list[i].id] ? ` · ${sets[list[i].id]} de ${list[i].sets} séries feitas` : ''), pick: () => { this.change(day.id, (p) => ({ ...p, ex: i })); this.setState({ screen: 'exercise' }); } })),

      restText: `${Math.floor(s.restLeft / 60)}:${String(s.restLeft % 60).padStart(2, '0')}`, ringOffset: (703.7 * (1 - s.restLeft / Math.max(1, s.restTotal))).toFixed(1),
      nextLabel: s.afterRest === 'next' ? nextIt.exercise : `${ord(setsDone + 1)} série de ${e.exercise}`, nextImg: pic(nextIt), nextHasImg: nextIt.media, nextNoImg: !nextIt.media,
      add15: () => { this.end += 15000; this.setState({ restLeft: s.restLeft + 15, restTotal: s.restTotal + 15 }); }, endRest: () => { if (!this.twice()) this.endRestNow(); },

      doneTitle: full ? 'Treino concluído! 🎉' : 'Bom treino! 💪', doneSub: title(lastDay) + (full ? ' completo' : ' · ' + (lastDone ? `${lastDone} de ${lastDay.items.length} exercícios` : series(lastTotal))),
      mc, mk, md, face: { calm: strong ? 'none' : 'inline', happy: strong ? 'inline' : 'none', sweatDelay: lastPop }, bubbleDelay: lastPop,
      confetti: Array.from({ length: full ? 16 : 9 }, (_, i) => ({ x: Math.round(((i * 37 + 11) % 100) * 0.92 + 2), w: 8 + (i % 3) * 2, h: i % 2 ? 14 : 8, r: i % 4 === 0 ? '50%' : '2px', c: colors[i % colors.length], d: (i * 53) % 380, t: 1100 + ((i * 97) % 500) })),
      headline: top ? `Hoje ${art[top][0]} ${verbs[level(perM[top])][art[top][1]]}!${level(perM[top]) === 4 ? ' 🔥' : ''}` : 'Mais um treino feito. Muito bem!', worked: byMost.map((k, i) => ({ label: mLabel[k], sets: series(perM[k]), color: heat(perM[k]), delay: 500 + i * 80 })),
      bodyAria: byMost.length ? 'Músculos trabalhados: ' + byMost.map((k) => `${mLabel[k]}, ${series(perM[k])}`).join('; ') : 'Nenhum músculo marcado',
      feels: ['Leve', 'Bom', 'Pesado'].map((f) => ({ label: f, pick: () => { this.setState({ feel: f }); const o = s.last?.out; if (o) { write(K.out, { ...read<Record<string, Out>>(K.out, {}), [o.body.p_id]: { ...o, body: { ...o.body, p_feel: f } } }); void this.flush(o.user); } }, ...pill(s.feel === f) })), hasFeel: !!s.feel,

      confirmEnd: s.confirmEnd, sheetCls: s.sheetOut ? 's-out' : 'e-fade', stop: (ev: Event) => ev.stopPropagation(), askEnd: () => { if (this.twice()) return; clearTimeout(this.sheet); this.setState({ confirmEnd: true, sheetOut: false }); },
      cancelEnd: () => { this.setState({ sheetOut: true }); clearTimeout(this.sheet); this.sheet = window.setTimeout(() => this.setState({ confirmEnd: false, sheetOut: false }), this.calm() ? 0 : 190); },
      endText: setsNow === 0 ? 'Você ainda não marcou nenhuma série. Tudo bem! Só que este treino não vai contar.' : 'Muito bem! O que você fez fica salvo e conta no seu mês.', endFace: { smile: setsNow === 0 ? 'none' : 'inline', oh: setsNow === 0 ? 'inline' : 'none' },
      exDotsAria: `${doneN} de ${list.length} exercícios feitos`, exDots: list.map((x, i) => { const fin = this.isDone(x, prog), some = !fin && !!sets[x.id]; return { delay: 120 + i * 60, mark: fin ? '✓' : '', border: fin || some ? 'var(--ok)' : 'var(--line)', bg: fin ? 'var(--ok)' : some ? 'linear-gradient(90deg, var(--ok) 50%, transparent 50%)' : 'transparent' }; }),
      endNow: () => { if (setsNow) { this.finish(day, prog!); return; } clearInterval(this.timer); const left = { ...s.prog }; delete left[day.id]; this.setState({ screen: 'home', prog: left, cur: null, confirmEnd: false, sheetOut: false }); },

      tabs: days.map((d, i) => ({ letter: d.label, pick: () => { if (i !== s.tab) this.setState({ tab: i, tabTick: s.tabTick + 1 }); }, ...pill(tabDay === d) })), tabDay: { title: title(tabDay), sub: tabDay.name }, tabIsNext: days[suggested] === tabDay,
      rows: tabDay.items.map((x, i) => ({ ...img(x), delay: Math.min(i * 25, 100), info: info(x), open: () => this.setState({ screen: 'detail', detailIdx: i }) })),
      startTab: () => this.startDay(days.indexOf(tabDay)), tabStartLabel: (started(tabDay) ? 'Continuar ' : 'Começar ') + title(tabDay),
      dx: { ...img(dx, true), sets: dx.sets, repsLabel: repsLabel(dx), repsShort: dx.kind === 'reps' ? range(dx.reps_min!, dx.reps_max!).replace(' a ', '–') : repsShort(dx), restShort: rest(dx), tip: dx.tip ?? '', hasTip: !!dx.tip, hasHist: hist.length > 0, chart: this.loadChart(hist, 312, 38, 104), hasGain: gain > 0, gain: String(gain).replace('.', ','), firstDate: hist.length ? dm(hist[0].day) : '' },
      goHome: go('home'), goPlans: go('plans'), goCal: go('calendar'), nav: { homeFg: nh.fg, homeBg: nh.bg, homeCur: nh.cur, plansFg: np.fg, plansBg: np.bg, plansCur: np.cur, calFg: nc.fg, calBg: nc.bg, calCur: nc.cur },
    };
  }

  render() {
    const v = this.vals(), box = 'flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; padding: 24px; text-align: center; font-size: calc(22px * var(--s))';
    return (
      <div class={`${v.rootClass} tela`}>
        {v.isLoading && <div role="status" style={box}>Abrindo seu treino…</div>}
        {v.isNoNet && (
          <div role="alert" style={box}>
            <p style="margin: 0">Sem internet. Confira a conexão do celular.</p>
            <button onClick={v.retry} style="min-height: 60px; padding: 0 28px; border-radius: 16px; border: none; background: var(--red); color: #fff; font-size: calc(22px * var(--s)); font-weight: 700">Tentar de novo</button>
          </div>
        )}
        {SCREENS.map((Tela, i) => <Tela key={i} v={v} />)}
      </div>
    );
  }
}
