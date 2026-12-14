/**
 * Supprime les modèles vidéo et les modèles passés en marketing,
 * puis soumet une seule invitation image en Utilitaire.
 * La catégorie est verrouillée : Meta ne peut pas la changer en Marketing.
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
const drop = ['invora_acces_video', 'invora_acces_image', 'invora_invitation_video'];
const body = [
  '✨ Bonjour {{1}}',
  '',
  '🎉 Votre invitation INVORA est prête.',
  '',
  'Vous êtes invité(e) à {{2}}.',
  '',
  '🎟️ Votre accès est disponible. Retrouvez votre invitation et les informations de l\'événement.',
  '',
  '🔐 Simple, rapide et sécurisé.',
  '',
  '👇 Ouvrez-le avec le bouton ci-dessous.',
  '',
  '🧡 L\'équipe INVORA',
  'bonjour@invoravenue.com',
  'THE NEW ERA OF DIGITAL ACCESS',
].join('\n');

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
    const detail = String(result.stderr ?? result.error?.message ?? 'curl').slice(0, 300);
    throw new Error(detail.replace(/EAA[A-Za-z0-9]+/g, ''));
  }
  const raw = Buffer.isBuffer(result.stdout) ? result.stdout.toString('utf8') : String(result.stdout ?? '');
  const split = raw.lastIndexOf('\n');
  const status = Number(raw.slice(split + 1).trim());
  let json = {};
  try { json = JSON.parse(raw.slice(0, split)); } catch { json = {}; }
  return { status, json };
}

if (process.argv.includes('--list')) {
  const listed = curl('GET', `https://graph.facebook.com/v25.0/${wabaId}/message_templates?fields=name,status,category,language,components&limit=50`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const rows = (listed.json.data ?? []).map((item) => ({
    name: item.name,
    status: item.status,
    category: item.category,
    header: (item.components ?? []).find((part) => part.type === 'HEADER')?.format ?? null,
    body: (item.components ?? []).find((part) => part.type === 'BODY')?.text ?? '',
  }));
  console.log(JSON.stringify(rows));
  process.exit(0);
}

const removed = [];
for (const name of drop) {
  const res = curl('DELETE', `https://graph.facebook.com/v25.0/${wabaId}/message_templates?name=${encodeURIComponent(name)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  removed.push(res.status >= 200 && res.status < 300
    ? { name, deleted: res.json.success === true }
    : { name, deleted: false, error: metaError(res.json, res.status) });
}

const bytes = fs.readFileSync('public/brand/invora-acces-officiel.jpg');
const session = curl('POST', `https://graph.facebook.com/v25.0/${appId}/uploads?file_name=invora-acces-officiel.jpg&file_length=${bytes.length}&file_type=image/jpeg`, {
  headers: { Authorization: `Bearer ${token}` },
});
if (session.status >= 400 || !session.json.id) {
  console.log(JSON.stringify({ removed, error: `envoi refusé: ${metaError(session.json, session.status)}` }));
  process.exit(1);
}
const uploaded = curl('POST', `https://graph.facebook.com/v25.0/${session.json.id}`, {
  headers: {
    Authorization: `OAuth ${token}`,
    file_offset: '0',
    'Content-Type': 'application/octet-stream',
  },
  body: bytes,
});
if (uploaded.status >= 400 || !uploaded.json.h) {
  console.log(JSON.stringify({ removed, error: `fichier non accepté: ${metaError(uploaded.json, uploaded.status)}` }));
  process.exit(1);
}

const created = curl('POST', `https://graph.facebook.com/v25.0/${wabaId}/message_templates`, {
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'invora_officiel_image',
    language: 'fr',
    category: 'UTILITY',
    allow_category_change: false,
    parameter_format: 'POSITIONAL',
    components: [
      { type: 'HEADER', format: 'IMAGE', example: { header_handle: [uploaded.json.h] } },
      { type: 'BODY', text: body, example: { body_text: [['Aminata', 'Mariage de Awa et Moussa']] } },
      {
        type: 'BUTTONS',
        buttons: [{
          type: 'URL',
          text: 'Voir mon accès',
          url: 'https://invoravenue.com/{{1}}',
          example: ['i/demo'],
        }],
      },
    ],
  }),
});
if (created.status >= 400) {
  console.log(JSON.stringify({ removed, error: `création refusée: ${metaError(created.json, created.status)}` }));
  process.exit(1);
}

const check = created.json.id
  ? curl('GET', `https://graph.facebook.com/v25.0/${created.json.id}?fields=name,status,category,language`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  : { json: {} };

console.log(JSON.stringify({
  removed,
  created: {
    name: check.json.name ?? 'invora_officiel_image',
    status: check.json.status ?? created.json.status ?? 'submitted',
    category: check.json.category ?? created.json.category ?? null,
    id: created.json.id ?? null,
  },
}));
