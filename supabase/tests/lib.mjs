// Helpers for tests against the LOCAL Supabase only. Refuses any other address.
import { execFileSync, execSync } from 'node:child_process';
const status = JSON.parse(execSync('npx supabase status -o json 2>/dev/null', { encoding: 'utf8' }));
export const URL_ = status.API_URL, KEY = status.PUBLISHABLE_KEY ?? status.ANON_KEY;
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(URL_)) throw new Error('These tests erase data and only run on the local database.');
export const sql = (q) => execFileSync('docker', ['exec', '-i', 'supabase_db_treino', 'psql', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qAt'], { input: q, encoding: 'utf8' }).trim();
export async function call(path, { token, method = 'GET', body, headers = {} } = {}) {
  const r = await fetch(URL_ + path, { method, headers: { apikey: KEY, ...(token ? { authorization: `Bearer ${token}` } : {}), 'content-type': 'application/json', ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  let json = null; try { json = text ? JSON.parse(text) : null; } catch { json = text; }
  return { status: r.status, ok: r.ok, json };
}
export const rpc = (name, token, body = {}) => call(`/rest/v1/rpc/${name}`, { token, method: 'POST', body });
export const login = (username, password) => call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: `${username}@treino.invalid`, password } });
export const item = (exercise_id, extra = {}) => ({ exercise_id, sets: 3, kind: 'reps', reps_min: 10, reps_max: 12, rest_s: 60, technique: 'Normal', tip: '', ...extra });
export function reset() {
  sql(`delete from auth.users; delete from public.workout_plans; update public.gym_settings set whatsapp='11900000000';`);
  const [username, password] = sql(`select username||'|'||password from (select 'dono' as username) u, lateral app.new_account('owner','Dono Teste',u.username,null)`).split('|');
  return { username, password };
}
