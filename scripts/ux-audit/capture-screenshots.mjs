/**
 * Captures écran via Chromium Playwright (sans dépendance npm locale).
 * Prérequis: serveur dev sur UX_AUDIT_BASE_URL (défaut http://127.0.0.1:8080)
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { uniqueCaptureRoutes } from './routes-catalog.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '../..');
const OUT_DIR = join(ROOT, 'docs/ux-audit/screenshots');
const BASE_URL = process.env.UX_AUDIT_BASE_URL ?? 'http://127.0.0.1:8080';
const VIEWPORT_W = 390;
const VIEWPORT_H = 844;

function defaultChrome() {
  const local = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  if (local && existsSync(local)) return local;
  const base = process.env.LOCALAPPDATA ?? process.env.HOME ?? '';
  const win = join(base, 'ms-playwright', 'chromium-1148', 'chrome-win', 'chrome.exe');
  if (existsSync(win)) return win;
  return null;
}

function slugify(path) {
  return path
    .replace(/^\//, '')
    .replace(/\//g, '__')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120) || 'root';
}

function captureUrl(chrome, url, outPath) {
  return new Promise((resolve, reject) => {
    const args = [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      `--window-size=${VIEWPORT_W},${VIEWPORT_H}`,
      `--screenshot=${outPath}`,
      url,
    ];
    const proc = spawn(chrome, args, { stdio: 'pipe', shell: false });
    let stderr = '';
    proc.stderr?.on('data', (d) => {
      stderr += d.toString();
    });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0 && existsSync(outPath)) resolve();
      else reject(new Error(stderr || `chrome exit ${code}`));
    });
    setTimeout(() => {
      proc.kill();
      reject(new Error('chrome timeout'));
    }, 45_000);
  });
}

async function waitForServer() {
  try {
    const res = await fetch(BASE_URL, { signal: AbortSignal.timeout(5000) });
    return res.ok || res.status < 500;
  } catch {
    return false;
  }
}

async function main() {
  const chrome = defaultChrome();
  if (!chrome) {
    console.error('Chromium introuvable. Installez: npx playwright install chromium');
    process.exit(1);
  }

  if (!(await waitForServer())) {
    console.error(`Serveur inaccessible: ${BASE_URL}`);
    console.error('Lancez: node node_modules/vite/bin/vite.js --port 8080');
    process.exit(1);
  }

  await mkdir(OUT_DIR, { recursive: true });
  const routes = uniqueCaptureRoutes();
  const manifest = [];

  for (const route of routes) {
    const url = `${BASE_URL}${route.path}`;
    const file = `${slugify(route.path)}.png`;
    const filePath = join(OUT_DIR, file);

    try {
      await captureUrl(chrome, url, filePath);
      manifest.push({
        id: route.id,
        name: route.name,
        path: route.path,
        journey: route.journey,
        kind: route.kind,
        component: route.component,
        screenshot: `screenshots/${file}`,
        finalUrl: url,
        status: 'ok',
      });
      console.log(`OK ${route.path}`);
      await new Promise((r) => setTimeout(r, 300));
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      manifest.push({
        id: route.id,
        name: route.name,
        path: route.path,
        journey: route.journey,
        kind: route.kind,
        component: route.component,
        screenshot: null,
        status: 'error',
        error: message,
      });
      console.error(`FAIL ${route.path}:`, message);
    }
  }

  await writeFile(
    join(ROOT, 'docs/ux-audit/capture-manifest.json'),
    JSON.stringify({ capturedAt: new Date().toISOString(), baseUrl: BASE_URL, routes: manifest }, null, 2),
  );

  const ok = manifest.filter((m) => m.screenshot).length;
  console.log(`\n${ok}/${routes.length} captures → docs/ux-audit/screenshots/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
