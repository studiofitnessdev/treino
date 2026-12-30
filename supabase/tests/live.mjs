// Checks the REAL project from outside, as a stranger with only the public key. It changes nothing and needs no password.
//   VITE_SUPABASE_URL=https://xxxx.supabase.co VITE_SUPABASE_KEY=sb_publishable_... npm run test:live
// It does not replace trying each kind of person by hand (card L-04).
import { readdirSync, readFileSync } from 'node:fs';
const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_KEY;
if (!url || !key) { console.error('Set VITE_SUPABASE_URL and VITE_SUPABASE_KEY.'); process.exit(2); }
if (/^sb_secret_/.test(key)) { console.error('That is a SECRET key. Use the publishable one, and replace this one in Supabase now.'); process.exit(2); }
const dir = new URL('../migrations/', import.meta.url), code = readdirSync(dir).filter((f) => !f.includes('catalog')).map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const tables = [...code.matchAll(/create (?:table|view) public\.(\w+)/g)].map((m) => m[1]), fns = [...code.matchAll(/create function public\.(\w+)\(([^)]*)\)/g)].map((m) => ({ name: m[1], args: Object.fromEntries(m[2].split(',').map((a) => a.trim().split(/\s+/)[0]).filter(Boolean).map((a) => [a, null])) }));
const ask = async (path, method = 'GET', body) => { const r = await fetch(url + path, { method, headers: { apikey: key, 'content-type': 'application/json' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000) }); return { status: r.status, text: await r.text() }; };
const bad = []; let n = 0;
const must = (ok, what) => { n++; if (!ok) bad.push(what); };
const set = await ask('/auth/v1/settings'); let s = {}; try { s = JSON.parse(set.text); } catch { /* reported below */ }
must(set.status === 200, `settings answered ${set.status}: is the address or key right?`);
must(s.disable_signup === true, 'SIGN-UP IS OPEN: turn it off in Supabase → Authentication');
must(s.external?.anonymous_users !== true, 'anonymous login is on: turn it off');
must(Object.entries(s.external ?? {}).every(([k, on]) => !on || k === 'email'), 'another way of logging in is on besides username and password');
for (const t of tables) { const r = await ask(`/rest/v1/${t}?select=*&limit=1`); must(r.status === 401 || r.status === 403, `a stranger reads ${t} (${r.status})`); }
// With the real argument names, so the refusal comes from the permission and not from a misspelt call.
for (const f of fns.filter((f) => f.name !== 'gym_contact')) { const r = await ask(`/rest/v1/rpc/${f.name}`, 'POST', f.args); must([401, 403].includes(r.status) && r.text.includes('permission denied for function'), `a stranger may call ${f.name} (${r.status} ${r.text.slice(0, 90)})`); }
must((await ask('/rest/v1/rpc/gym_contact', 'POST', {})).status === 200, 'the gym WhatsApp does not show on the login screen');
console.log(`${n} checks, ${tables.length} tables, ${fns.length} functions.`, bad.length ? `\nPROBLEMS:\n- ${bad.join('\n- ')}` : 'A stranger gets nothing but the gym WhatsApp.');
process.exit(bad.length ? 1 : 0);
