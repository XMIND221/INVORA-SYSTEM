/**
 * Copie VITE_SUPABASE_* (racine .env) → EXPO_PUBLIC_* (apps/mobile/.env)
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mobileDir = path.join(root, 'apps', 'mobile');
const mobileEnvPath = path.join(mobileDir, '.env');
const rootEnvPath = path.join(root, '.env');
const rootExamplePath = path.join(root, '.env.example');

function parseEnvFile(content) {
  const out = {};
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function detectLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    if (!/wi-?fi|wlan|wireless/i.test(name)) continue;
    for (const net of nets[name] ?? []) {
      if (net.family !== 'IPv4' || net.internal) continue;
      if (/^192\.168\./.test(net.address) && !net.address.startsWith('192.168.137.')) {
        return net.address;
      }
    }
  }
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] ?? []) {
      if (net.family !== 'IPv4' || net.internal) continue;
      if (/^192\.168\./.test(net.address) && !net.address.startsWith('192.168.137.')) {
        return net.address;
      }
    }
  }
  return null;
}

function rewriteLocalhostUrl(url, lanIp) {
  if (!url || !lanIp) return url;
  return url
    .replace('http://127.0.0.1', `http://${lanIp}`)
    .replace('http://localhost', `http://${lanIp}`);
}

function loadRootVars() {
  if (fs.existsSync(rootEnvPath)) {
    console.log('[mobile-env] Lecture:', rootEnvPath);
    return parseEnvFile(fs.readFileSync(rootEnvPath, 'utf8'));
  }
  if (fs.existsSync(rootExamplePath)) {
    console.warn('[mobile-env] .env racine absent — fallback .env.example');
    return parseEnvFile(fs.readFileSync(rootExamplePath, 'utf8'));
  }
  console.warn('[mobile-env] Aucun .env a la racine');
  return {};
}

const vars = loadRootVars();

let supabaseUrl = vars.EXPO_PUBLIC_SUPABASE_URL || vars.VITE_SUPABASE_URL || '';
const supabaseKey =
  vars.EXPO_PUBLIC_SUPABASE_ANON_KEY || vars.VITE_SUPABASE_ANON_KEY || '';
let appUrl = vars.EXPO_PUBLIC_APP_URL || vars.VITE_APP_URL || 'http://localhost:8080';
const publicClaimUrl =
  vars.EXPO_PUBLIC_PUBLIC_CLAIM_URL || vars.VITE_PUBLIC_CLAIM_URL || '';
const paytechEnv = vars.EXPO_PUBLIC_PAYTECH_ENV || vars.VITE_PAYTECH_ENV || vars.PAYTECH_ENV || 'test';
const ngrokToken = vars.NGROK_AUTHTOKEN || '';
const forceLocalhost = vars.EXPO_PUBLIC_SUPABASE_USE_LOCALHOST === '1';
const supabaseIsLocal = /127\.0\.0\.1|localhost|:54321/.test(supabaseUrl);

if (!forceLocalhost && /127\.0\.0\.1|localhost/.test(appUrl)) {
  const lanIp = detectLanIp();
  if (lanIp) {
    if (supabaseIsLocal) {
      supabaseUrl = rewriteLocalhostUrl(supabaseUrl, lanIp);
    }
    appUrl = rewriteLocalhostUrl(appUrl, lanIp);
    console.log(`[mobile-env] app URL localhost → LAN ${lanIp} (liens invitation testables sur téléphone)`);
  }
} else if (!supabaseIsLocal) {
  console.log('[mobile-env] Supabase cloud — pas de rewrite LAN');
}

if (!supabaseUrl || !supabaseKey || supabaseKey.includes('your-publishable')) {
  console.warn('[mobile-env] ATTENTION: cles Supabase manquantes ou placeholder.');
  console.warn('[mobile-env] Editez .env a la racine puis relancez: npm run mobile:sync-env');
}

const lines = [
  '# Genere par npm run mobile:sync-env — source: .env racine INVORA',
  `EXPO_PUBLIC_SUPABASE_URL=${supabaseUrl}`,
  `EXPO_PUBLIC_SUPABASE_ANON_KEY=${supabaseKey}`,
  `EXPO_PUBLIC_APP_URL=${appUrl}`,
];

if (publicClaimUrl) {
  lines.push(`EXPO_PUBLIC_PUBLIC_CLAIM_URL=${publicClaimUrl}`);
}

lines.push(`EXPO_PUBLIC_PAYTECH_ENV=${paytechEnv}`);

if (ngrokToken) {
  lines.push(`NGROK_AUTHTOKEN=${ngrokToken}`);
}

fs.mkdirSync(mobileDir, { recursive: true });
fs.writeFileSync(mobileEnvPath, `${lines.join('\n')}\n`, 'utf8');
console.log('[mobile-env] Ecrit:', mobileEnvPath);
