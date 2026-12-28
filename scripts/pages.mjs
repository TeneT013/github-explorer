import { copyFile, mkdir } from 'node:fs/promises';
import { build, loadEnv } from 'vite';

const env = loadEnv('production', process.cwd());
if (!env.VITE_SUPABASE_URL?.startsWith('https://') ||
    !URL.canParse(env.VITE_SUPABASE_URL) ||
    !env.VITE_SUPABASE_PUBLISHABLE_KEY?.startsWith('sb_publishable_')) {
  throw new Error('Проверьте VITE_SUPABASE_URL и VITE_SUPABASE_PUBLISHABLE_KEY');
}
const path = process.env.PAGES_PATH ?? '/github-explorer';
const base = path.replace(/\/+$/, '') + '/';
process.env.VITE_PAGES = 'true';
await build({ base });
// Pages обслуживает прямые ссылки без правил перезаписи на сервере.
for (const route of ['login', 'blocks', 'table']) {
  await mkdir('dist/' + route, { recursive: true });
  await copyFile('dist/index.html', 'dist/' + route + '/index.html');
}
await copyFile('dist/index.html', 'dist/404.html');
