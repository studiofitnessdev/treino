// Task board: node tasks/board.mjs   (no dependencies)
// Cards live in tasks/cards/*.md. The board only reads and rewrites those files.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = process.env.CARDS_DIR || path.join(here, 'cards');
const PORT = Number(process.env.PORT || 4321);
export const STATUSES = ['todo', 'doing', 'review', 'done'];
const HEAD = /^## ([A-Z]+-\d+) · (.+)$/;

const files = () => fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const write = (f, text) => { const p = path.join(dir, f); fs.writeFileSync(p + '.tmp', text); fs.renameSync(p + '.tmp', p); };

export function parse(file, text) {
  const lines = text.split('\n'), cards = [];
  const area = (lines.find((l) => l.startsWith('# ')) || '# ' + file).slice(2);
  lines.forEach((line, i) => {
    const h = line.match(HEAD);
    if (!h) return;
    let end = lines.findIndex((l, j) => j > i && l.startsWith('## '));
    if (end < 0) end = lines.length;
    const c = { id: h[1], title: h[2], area, file, line: i, end, status: 'todo', labels: [], needs: [], size: '' };
    let j = i + 1;
    for (; j < end && lines[j].trim(); j++) {
      const [, k, v] = lines[j].match(/^(\w+):\s*(.*)$/) || [];
      if (k === 'labels' || k === 'needs') c[k] = v.split(',').map((x) => x.trim()).filter(Boolean);
      else if (k === 'status' || k === 'size') c[k] = v.trim();
    }
    c.body = lines.slice(j, end).join('\n').trim();
    cards.push(c);
  });
  return cards;
}

const all = () => files().flatMap((f) => parse(f, read(f)));
const find = (id) => { const c = all().find((x) => x.id === id); if (!c) throw new Error('No card ' + id); return c; };

function change(id, fn) {
  const c = find(id), lines = read(c.file).split('\n');
  fn(lines, c);
  write(c.file, lines.join('\n'));
}

const actions = {
  move: ({ id, status }) => {
    if (!STATUSES.includes(status)) throw new Error('Unknown status');
    change(id, (lines, c) => {
      const i = lines.findIndex((l, j) => j > c.line && j < c.end && l.startsWith('status:'));
      if (i < 0) lines.splice(c.line + 1, 0, 'status: ' + status); else lines[i] = 'status: ' + status;
    });
  },
  check: ({ id, index, on }) => change(id, (lines, c) => {
    let n = -1;
    for (let i = c.line; i < c.end; i++) if (/^- \[[ x]\] /.test(lines[i]) && ++n === index) { lines[i] = `- [${on ? 'x' : ' '}] ` + lines[i].slice(6); return; }
    throw new Error('No such item');
  }),
  add: ({ file, title }) => {
    title = String(title || '').replace(/\s+/g, ' ').trim();
    if (!title || !files().includes(file)) throw new Error('Title and area are required');
    const cards = parse(file, read(file)), prefix = cards[0].id.split('-')[0];
    const n = Math.max(...cards.map((c) => Number(c.id.split('-')[1]))) + 1;
    const id = `${prefix}-${String(n).padStart(2, '0')}`;
    write(file, read(file).trimEnd() + `\n\n## ${id} · ${title}\nstatus: todo\n`);
    return id;
  },
};

export const server = http.createServer((req, res) => {
  const send = (code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store' }); res.end(body); };
  // Only this computer's own board page may use it.
  const host = req.headers.host || '';
  if (!/^(127\.0\.0\.1|localhost):\d+$/.test(host)) return send(403, '{}');
  if (req.method === 'GET' && req.url === '/') return send(200, fs.readFileSync(path.join(here, 'board.html')), 'text/html');
  if (req.method === 'GET' && req.url === '/cards') return send(200, JSON.stringify({ files: files().map((f) => ({ file: f, area: read(f).match(/^# (.+)$/m)[1] })), cards: all() }));
  if (req.method !== 'POST' || req.headers.origin !== 'http://' + host) return send(404, '{}');
  let raw = '';
  req.on('data', (d) => { raw += d; if (raw.length > 1e5) req.destroy(); });
  req.on('end', () => {
    try {
      const { action, ...args } = JSON.parse(raw);
      if (!Object.hasOwn(actions, action)) throw new Error('Unknown action');
      send(200, JSON.stringify({ id: actions[action](args) }));
    } catch (e) { send(400, JSON.stringify({ error: e.message })); }
  });
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is busy. Is the board already open? Try PORT=4322 node tasks/board.mjs` : e.message); process.exit(1); });
  server.listen(PORT, '127.0.0.1', () => console.log(`Board: http://localhost:${PORT}  (Ctrl+C to stop)`));
}
