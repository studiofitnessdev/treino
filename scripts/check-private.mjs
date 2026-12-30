#!/usr/bin/env node
// Refuses student data and secret keys before they reach git (this repo is public).
//   node scripts/check-private.mjs staged           what is about to be committed
//   node scripts/check-private.mjs range A..B       every commit in a range, not only the last one
//   node scripts/check-private.mjs all              the whole history
// Student names and other private words are read from private/ on this computer; they are never written here.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const git = (args, input) => execFileSync('git', args, { cwd: root, input, maxBuffer: 1 << 30, stdio: ['pipe', 'pipe', 'inherit'] });
const lines = (b) => b.toString('utf8').split('\0').filter(Boolean);
export const norm = (s) => s.normalize('NFC').toLocaleLowerCase('pt-BR');

const BAD_PATH = /(^|\/)private\/|workouts[_-]?export|(^|\/)workouts\.json$|\.bundle$|(^|\/)\.env(?!\.example$)(\.|$)|\.(pem|p12|key)$/i;
const SECRETS = [
  ['Supabase secret key', /sb_secret_[A-Za-z0-9_-]{8,}/],
  ['login token (JWT)', /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['GitHub token', /\bgh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}/],
  ['database address with password', /postgres(ql)?:\/\/[^\s:/@]+:(?!postgres@|\$|<|\[)[^\s@]+@/],
];

export function privateTerms(dir = join(root, 'private')) {
  const terms = [];
  const plans = join(dir, 'workouts.json'), extra = join(dir, 'blocked-terms.txt');
  if (existsSync(plans)) for (const p of JSON.parse(readFileSync(plans, 'utf8'))) terms.push(norm(p.student));
  if (existsSync(extra)) for (const t of readFileSync(extra, 'utf8').split('\n')) if (t.trim()) terms.push(norm(t.trim()));
  return [...new Set(terms)].filter((t) => t.length > 3);
}

/** Problems found in one file. Never prints the private word itself. */
export function problems(path, bytes, terms) {
  const out = [];
  if (BAD_PATH.test(path)) out.push('this path is never allowed');
  if (bytes.includes(0)) return out; // pictures, fonts and animations
  const text = bytes.toString('utf8'), low = norm(text), digits = low.replace(/[\s().+-]/g, '');
  for (const [what, re] of SECRETS) if (re.test(text)) out.push(what);
  if (terms.some((t) => low.includes(t) || (/^\d{8,}$/.test(t) && digits.includes(t)))) out.push('student name or other private word');
  return out;
}

function check(items, terms) {
  const found = [], seen = new Set();
  for (const { where, path, object } of items) {
    const key = object + path;
    if (seen.has(key)) continue;
    seen.add(key);
    for (const p of problems(path, git(['cat-file', 'blob', object]), terms)) found.push(`${where} ${path}: ${p}`);
  }
  return found;
}

function changed(args, where) { // "raw" diff rows: meta, then path
  const parts = lines(git(args)), items = [];
  for (let i = 0; i < parts.length; i++) {
    const m = /^:\d+ (\d+) [0-9a-f]+ ([0-9a-f]+) ([A-Z])/.exec(parts[i].trim());
    if (!m) continue;
    const path = parts[++i];
    if (m[3] !== 'D' && m[1] !== '160000') items.push({ where, path, object: m[2] });
  }
  return items;
}

function main([mode, range]) {
  const terms = privateTerms();
  if (!terms.length) console.warn('check-private: private/ is not on this computer, so student names were NOT checked.');
  let found = [];
  if (mode === 'staged') found = check(changed(['diff', '--cached', '--raw', '-z', '--no-renames', '--abbrev=40'], 'staged'), terms);
  else {
    const commits = git(['rev-list', ...(mode === 'all' ? ['--all'] : range.split(' '))]).toString().split('\n').filter(Boolean);
    const items = [];
    for (const c of commits) {
      items.push(...changed(['diff-tree', '--root', '-r', '-m', '--raw', '-z', '--no-renames', '--no-commit-id', '--abbrev=40', c], c.slice(0, 7)));
      for (const p of problems('message', git(['log', '-1', '--format=%an%n%ae%n%cn%n%ce%n%B', c]), terms)) found.push(`${c.slice(0, 7)} commit message or author: ${p}`);
    }
    found.push(...check(items, terms));
    console.log(`check-private: ${commits.length} commits, ${items.length} files, ${terms.length} private words`);
  }
  if (found.length) {
    console.error('\nSTOPPED: private data or a secret key would become public:\n  ' + found.join('\n  ') + '\n');
    process.exit(1);
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
