/**
 * Soumet l'invitation image Utilitaire qui indique le code et le téléphone.
 * N'affiche pas le jeton.
 */
import { spawnSync } from 'node:child_process';
import fs from 'fs';
import path from 'path';

function loadEnvFile(rel) {
  const abs = path.resolve(rel);
  if (!fs.existsSync(abs)) return;
  for (const line of fs.readFileSync(abs, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1);
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvFile('supabase/functions/.env.whatsapp');

const token = (process.env.WHATSAPP_ACCESS_TOKEN ?? '').trim();
const wabaId = (process.env.WHATSAPP_BUSINESS_ACCOUNT_ID ?? '').trim();
const appId = '29548356938147615';
const body = 'Bonjour {{1}}, votre accès INVORA pour {{2}} est prêt. Il couvre cet événement, salon, conférence, entreprise, réception ou autre. Sur la page, saisissez d\'abord le code secret indiqué dans ce message, puis le numéro WhatsApp de votre inscription. Ouvrez-le avec le bouton ci-dessous.';

if (!token || !wabaId) {
  console.error('Compte WhatsApp injoignable.');
  process.exit(1);
}

function metaError(json, status) {
  const err = json?.error ?? {};
  return [err.message, err.error_user_msg, err.code, err.error_subcode]
    .filter((part) => part != null && part !== '')
    .join(' | ')
    .replace(/EAA[A-Za-z0-9]+/g, '')
    .slice(0, 500) || `http_${status}`;
}

function curl(method, url, { headers = {}, body: payload } = {}) {
  const args = ['-sS', '--max-time', '120', '-X', method, '-w', '\n%{http_code}', url];
  for (const [key, value] of Object.entries(headers)) args.push('-H', `${key}: ${value}`);
  const options = { maxBuffer: 30 * 1024 * 1024 };
  if (Buffer.isBuffer(payload)) {
    args.push('--data-binary', '@-');
    options.input = payload;
  } else if (typeof payload === 'string') {
    args.push('--data-binary', payload);
  }
  const result = spawnSync('curl.exe', args, options);
  if (result.error || result.status !== 0) {
    throw new Error(String(result.stderr ?? result.error?.message ?? 'curl').replace(/EAA[A-Za-z0-9]+/g, '').slice(0, 300));
  }
  const raw = Buffer.isBuffer(result.stdout) ? result.stdout.toString('utf8') : String(result.stdout ?? '');
  const split = raw.lastIndexOf('\n');
  const status = Number(raw.slice(split + 1).trim());
  let json = {};
  try { json = JSON.parse(raw.slice(0, split)); } catch { json = {}; }
  return { status, json };
}

const auth = { Authorization: `Bearer ${token}` };
if (process.argv.includes('--reason')) {
  const listed = curl('GET', `https://graph.facebook.com/v25.0/${wabaId}/message_templates?fields=name,status,category,rejected_reason&limit=50`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const rows = (listed.json.data ?? []).map((item) => ({
    name: item.name,
    status: item.status,
    category: item.category,
    reason: item.rejected_reason ?? null,
  }));
  console.log(JSON.stringify(rows));
  process.exit(0);
}

const bytes = fs.readFileSync('public/brand/invora-acces-officiel.jpg');
const session = curl('POST', `https://graph.facebook.com/v25.0/${appId}/uploads?file_name=invora-acces-officiel.jpg&file_length=${bytes.length}&file_type=image/jpeg`, { headers: auth });
if (session.status >= 400 || !session.json.id) {
  console.log(JSON.stringify({ error: `envoi refusé: ${metaError(session.json, session.status)}` }));
  process.exit(1);
}
const uploaded = curl('POST', `https://graph.facebook.com/v25.0/${session.json.id}`, {
  headers: { Authorization: `OAuth ${token}`, file_offset: '0', 'Content-Type': 'application/octet-stream' },
  body: bytes,
});
if (uploaded.status >= 400 || !uploaded.json.h) {
  console.log(JSON.stringify({ error: `fichier non accepté: ${metaError(uploaded.json, uploaded.status)}` }));
  process.exit(1);
}

function submit(name, text, sampleName = 'Aminata') {
  const created = curl('POST', `https://graph.facebook.com/v25.0/${wabaId}/message_templates`, {
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name,
      language: 'fr',
      category: 'UTILITY',
      allow_category_change: false,
      parameter_format: 'POSITIONAL',
      components: [
        { type: 'HEADER', format: 'IMAGE', example: { header_handle: [uploaded.json.h] } },
        { type: 'BODY', text, example: { body_text: [[sampleName, 'Conférence annuelle']] } },
        {
          type: 'BUTTONS',
          buttons: [{ type: 'URL', text: 'Voir mon accès', url: 'https://invoravenue.com/{{1}}', example: ['i/demo'] }],
        },
      ],
    }),
  });
  if (created.status >= 400 || !created.json.id) {
    return { name, error: metaError(created.json, created.status) };
  }
  const check = curl('GET', `https://graph.facebook.com/v25.0/${created.json.id}?fields=name,status,category,rejected_reason`, { headers: auth });
  return {
    name: check.json.name ?? name,
    status: check.json.status ?? created.json.status ?? 'submitted',
    category: check.json.category ?? created.json.category ?? null,
    reason: check.json.rejected_reason ?? null,
    id: created.json.id,
  };
}

const page = submit('invora_serie_entete', 'Bonjour {{1}}, votre accès INVORA pour {{2}} est prêt. Il couvre cet événement, salon, conférence, entreprise, réception ou autre. Sur la page, saisissez d\'abord la série indiquée au début de ce message, puis votre numéro WhatsApp. Ouvrez-le avec le bouton ci-dessous.', 'Aminata');
let removed = [];
if (page.status === 'PENDING' && page.category === 'UTILITY') {
  for (const name of ['invora_ouverture_entete', 'invora_page_entete', 'invora_entree_entete']) {
    const drop = curl('DELETE', `https://graph.facebook.com/v25.0/${wabaId}/message_templates?name=${name}`, { headers: auth });
    removed.push(drop.status < 400
      ? { name, deleted: drop.json.success === true }
      : { name, deleted: false, error: metaError(drop.json, drop.status) });
  }
}
console.log(JSON.stringify({ page, removed }));
