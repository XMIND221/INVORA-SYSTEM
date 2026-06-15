import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const mobile = join(root, 'apps/mobile');

function walk(dir, acc = [], filter) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (name === 'node_modules' || name === '.git') continue;
      walk(p, acc, filter);
    } else if (filter(p)) acc.push(p);
  }
  return acc;
}

const components = walk(join(mobile, 'components'), [], (p) => /\.tsx$/.test(p));
const hooks = walk(join(mobile, 'hooks'), [], (p) => /\.ts$/.test(p));
const services = walk(join(mobile, 'services'), [], (p) => /\.ts$/.test(p));
const routes = walk(join(mobile, 'app'), [], (p) => /\\app\\.*\.tsx$/.test(p) || /\/app\/.*\.tsx$/.test(p));

console.log(JSON.stringify({
  components: components.length,
  hooks: hooks.length,
  services: services.length,
  routes: routes.length,
}, null, 2));
