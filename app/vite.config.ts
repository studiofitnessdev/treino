import preact from '@preact/preset-vite';
import { createReadStream, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/** Exercise pictures live in /media, outside the app. While developing they are served from there; the publishing step copies them. */
const media: Connect.NextHandleFunction = (req, res, next) => {
  const m = /^\/(?:treino\/)?media\/(exercises|thumbs)\/([A-Z0-9]+\.webp)$/.exec((req.url ?? '').split('?')[0]);
  const file = m && here(`../media/${m[1]}/${m[2]}`);
  if (!file || !existsSync(file)) return next();
  res.setHeader('content-type', 'image/webp');
  createReadStream(file).pipe(res);
};

/** The browser refuses scripts, styles and connections from anywhere else, even if a bug let some text in. */
const policy = (supabase: string): Plugin => ({
  name: 'policy', apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', injectTo: 'head-prepend', attrs: { 'http-equiv': 'Content-Security-Policy',
    content: `default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; manifest-src 'self'; worker-src 'self'; connect-src 'self' ${supabase}; base-uri 'none'; form-action 'none'` } }],
});

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, here('..'), 'VITE_');
  if (command === 'build' && (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_KEY)) throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_KEY. See .env.example.');
  if (/sb_secret_|service_role/.test(env.VITE_SUPABASE_KEY ?? '')) throw new Error('That is a SECRET key. The app only takes the publishable one.');
  return {
    root: here('.'), base: '/treino/', envDir: here('..'), publicDir: here('public'),
    plugins: [preact(), policy(env.VITE_SUPABASE_URL ?? ''), { name: 'media', configureServer: (s) => void s.middlewares.use(media), configurePreviewServer: (s) => void s.middlewares.use(media) }],
    build: { outDir: here('../dist'), emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0, modulePreload: { polyfill: false }, rollupOptions: { input: [here('index.html'), here('professor/index.html')].filter(existsSync) } },
  };
});
