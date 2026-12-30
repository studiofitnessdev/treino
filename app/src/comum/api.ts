// The only door to the server. It holds no secret: the key below is public, and the database decides what each person can see.
import { AuthClient } from '@supabase/auth-js';

const URL_ = import.meta.env.VITE_SUPABASE_URL as string;
const KEY = import.meta.env.VITE_SUPABASE_KEY as string;

export class ApiError extends Error {
  constructor(
    public kind: 'offline' | 'saiu' | 'negado' | 'conflito' | 'erro',
    message: string,
    public code = '',
  ) {
    super(message);
  }
}

/** `prefix` keeps each app's saved data apart: fitness reports and our two apps share the same web address. */
export function makeApi(prefix: string) {
  const loginKey = `${prefix}:login`;
  const stayKey = `${prefix}:ficar`;
  const box = () => (localStorage.getItem(stayKey) === 'nao' ? sessionStorage : localStorage);
  const auth = new AuthClient({
    url: `${URL_}/auth/v1`,
    headers: { apikey: KEY },
    storageKey: loginKey,
    storage: { getItem: (k) => box().getItem(k), setItem: (k, v) => box().setItem(k, v), removeItem: (k) => (localStorage.removeItem(k), sessionStorage.removeItem(k)) },
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  });

  async function token(force = false): Promise<string> {
    const { data, error } = force ? await auth.refreshSession() : await auth.getSession();
    if (data.session) return data.session.access_token;
    if (error && (error.name === 'AuthRetryableFetchError' || !navigator.onLine)) throw new ApiError('offline', 'Sem internet');
    throw new ApiError('saiu', 'Entre de novo');
  }

  async function call<T>(path: string, init: { method?: string; body?: unknown; headers?: Record<string, string>; open?: boolean } = {}, again = true): Promise<T> {
    const bearer = init.open ? KEY : await token();
    let r: Response;
    const stop = new AbortController(), clock = setTimeout(() => stop.abort(), 20000); // not AbortSignal.timeout: iPhones stuck on iOS 15 don't have it
    try {
      r = await fetch(`${URL_}/rest/v1/${path}`, {
        method: init.method ?? 'GET',
        headers: { apikey: KEY, ...(init.open ? {} : { authorization: `Bearer ${bearer}` }), 'content-type': 'application/json', ...init.headers },
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
        signal: stop.signal,
      });
    } catch {
      throw new ApiError('offline', 'Sem internet');
    } finally {
      clearTimeout(clock);
    }
    if (r.status === 401 && again && !init.open) {
      await token(true);
      return call(path, init, false);
    }
    const text = await r.text();
    if (r.ok) return (text ? JSON.parse(text) : null) as T;
    let e: { code?: string; message?: string } = {};
    try {
      e = JSON.parse(text);
    } catch {
      /* not JSON: a proxy or an outage */
    }
    const kind = r.status === 401 ? 'saiu' : r.status === 409 && e.code !== '23505' ? 'conflito' : e.code === '42501' ? 'negado' : r.status >= 500 || r.status === 429 || r.status === 408 ? 'offline' : 'erro';
    throw new ApiError(kind, e.message ?? 'erro', e.code);
  }

  return {
    rpc: <T>(name: string, body: Record<string, unknown> = {}) => call<T>(`rpc/${name}`, { method: 'POST', body }),
    /** Works without a login. Only the gym's WhatsApp does. */
    open: <T>(name: string) => call<T>(`rpc/${name}`, { method: 'POST', body: {}, open: true }),
    get: <T>(path: string) => call<T>(path),
    send: <T>(method: 'POST' | 'PATCH' | 'DELETE', path: string, body?: unknown, prefer = 'return=minimal') => call<T>(path, { method, body, headers: { prefer } }),

    hasLogin: () => box().getItem(loginKey) !== null,
    async login(username: string, password: string, stay: boolean): Promise<string | null> {
      localStorage.setItem(stayKey, stay ? 'sim' : 'nao');
      const { error } = await auth.signInWithPassword({ email: `${plainUser(username)}@treino.invalid`, password });
      if (!error) return null;
      if (error.name === 'AuthRetryableFetchError' || !navigator.onLine) return 'Sem internet. Confira a conexão e tente de novo.';
      if (error.status === 429) return 'Muitas tentativas. Espere uns minutos e tente de novo.';
      return 'Usuário ou senha não conferem.'; // the same for both, so nobody can find out who has an account
    },
    async logout() {
      await auth.signOut({ scope: 'local' }).catch(() => {});
      localStorage.removeItem(loginKey);
      sessionStorage.removeItem(loginKey);
    },
  };
}
export type Api = ReturnType<typeof makeApi>;

export const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const plainUser = (s: string) => plain(s.trim()).replace(/\s+/g, '.').replace(/[^a-z0-9.]/g, '');

export const MEDIA = (import.meta.env.VITE_MEDIA_URL as string) || `${import.meta.env.BASE_URL}media/`;
export const animation = (id: string) => `${MEDIA}exercises/${id}.webp`;
export const still = (id: string) => `${MEDIA}thumbs/${id}.webp`;
export const whatsapp = (digits: string | null, text: string) => (digits ? `https://wa.me/55${digits}?text=${encodeURIComponent(text)}` : '#');
