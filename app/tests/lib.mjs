// Builds the app, serves it like the real site and opens it in a phone-sized browser. Local database only.
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { chromium } from 'playwright-core';
import { KEY, URL_ } from '../../supabase/tests/lib.mjs';

const cache = `${homedir()}/Library/Caches/ms-playwright`;
const shell = process.env.CHROME ?? (existsSync(cache) ? readdirSync(cache).filter((d) => d.startsWith('chromium_headless_shell')).sort().map((d) => `${cache}/${d}/chrome-headless-shell-mac-arm64/chrome-headless-shell`).at(-1) : undefined);
const env = { ...process.env, VITE_SUPABASE_URL: URL_, VITE_SUPABASE_KEY: KEY };
export async function open(port) {
  const out = `../dist-test-${port}`;
  execFileSync('npx', ['vite', 'build', 'app', '--outDir', out, '--logLevel', 'error'], { env, stdio: 'inherit' });
  const server = spawn('node_modules/.bin/vite', ['preview', 'app', '--outDir', out, '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { env, stdio: 'ignore' });
  const base = `http://127.0.0.1:${port}/treino/`;
  for (let i = 0; i < 50; i++) { try { if ((await fetch(base)).ok) break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const browser = await chromium.launch({ executablePath: shell });
  return { base, browser, close: async () => { await browser.close(); server.kill(); execFileSync('rm', ['-rf', `dist-test-${port}`]); } };
}
/** Every script error, blocked resource or refused connection fails the test. */
export async function person(browser, { width = 390, height = 844, touch = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', deviceScaleFactor: touch ? 2 : 1 });
  await ctx.addInitScript(() => { delete AbortSignal.timeout; }); // as on an iPhone that stopped at iOS 15
  const page = await ctx.newPage(), problems = [];
  page.setDefaultTimeout(process.env.CI ? 12000 : 3500);
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !(/ERR_FAILED/.test(m.text()) && /\/treino\/media\//.test(m.location().url)) /* pictures, while the test is offline */ && !/ERR_INTERNET_DISCONNECTED|status of (40[013]|409 \((ficha|modelo)_mudou\))/.test(m.text())) problems.push(m.text()); });
  return { ctx, page, problems };
}
export function steps() {
  let n = 0; const fails = [];
  return {
    t: async (name, fn, page) => { if (page && fails.length >= 2) return; try { await fn(); n++; } catch (e) { fails.push(`${name}: ${String(e.message).split('\n').slice(0, 4).join(' ').slice(0, 400)}`); if (page && process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/falha-${fails.length}.png` }).catch(() => {}); } },
    end: () => { if (process.env.GITHUB_ACTIONS) for (const f of fails) console.log(`::error::${f.replace(/\x1b\[\d+m/g, '')}`); console.log(fails.length ? `FAILED ${fails.length}\n- ${fails.join('\n- ')}` : 'all passed', `(${n} passed${fails.length ? ', stopped early: later steps need the earlier ones' : ''})`); process.exitCode = fails.length ? 1 : 0; },
  };
}
