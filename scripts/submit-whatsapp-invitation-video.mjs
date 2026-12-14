/**
 * Soumet le modèle utility invora_invitation_video (en-tête vidéo).
 * Ne touche pas aux modèles déjà approuvés. N'affiche pas le jeton.
 */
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
const videoPath = path.resolve('public/brand/invora-acces-motion.mp4');
const templateName = 'invora_invitation_video';

if (!token || !wabaId) {
  console.error('Compte WhatsApp injoignable.');
  process.exit(1);
}
if (!fs.existsSync(videoPath)) {
  console.error('Vidéo introuvable.');
  process.exit(1);
}

const video = fs.readFileSync(videoPath);
if (!video.includes(Buffer.from('avc1'))) {
  console.error('La vidéo n’est pas en H.264.');
  process.exit(1);
}

function metaError(json, status) {
  const err = json?.error ?? {};
  return [err.message, err.error_user_msg, err.code, err.error_subcode]
    .filter((part) => part != null && part !== '')
    .join(' | ')
    .replace(/EAA[A-Za-z0-9]+/g, '')
    .slice(0, 400) || `http_${status}`;
}

const sessionRes = await fetch(
  `https://graph.facebook.com/v25.0/${appId}/uploads?file_name=invora-acces-motion.mp4&file_length=${video.length}&file_type=video/mp4`,
  { method: 'POST', headers: { Authorization: `Bearer ${token}` } },
);
const session = await sessionRes.json().catch(() => ({}));
if (!sessionRes.ok || !session.id) {
  console.error('Envoi de la vidéo refusé:', metaError(session, sessionRes.status));
  process.exit(1);
}

const uploadRes = await fetch(`https://graph.facebook.com/v25.0/${session.id}`, {
  method: 'POST',
  headers: {
    Authorization: `OAuth ${token}`,
    file_offset: '0',
    'Content-Type': 'application/octet-stream',
  },
  body: video,
});
const uploaded = await uploadRes.json().catch(() => ({}));
if (!uploadRes.ok || !uploaded.h) {
  console.error('Vidéo non acceptée:', metaError(uploaded, uploadRes.status));
  process.exit(1);
}

const createdRes = await fetch(`https://graph.facebook.com/v25.0/${wabaId}/message_templates`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: templateName,
    language: 'fr',
    category: 'UTILITY',
    parameter_format: 'POSITIONAL',
    components: [
      {
        type: 'HEADER',
        format: 'VIDEO',
        example: { header_handle: [uploaded.h] },
      },
      {
        type: 'BODY',
        text: 'Bonjour {{1}}, votre accès INVORA pour {{2}} est prêt. Ouvrez-le avec le bouton ci-dessous.',
        example: { body_text: [['Aminata', 'Mariage de Awa et Moussa']] },
      },
      {
        type: 'BUTTONS',
        buttons: [
          {
            type: 'URL',
            text: 'Voir mon accès',
            url: 'https://invoravenue.com/{{1}}',
            example: ['i/demo'],
          },
        ],
      },
    ],
  }),
});
const created = await createdRes.json().catch(() => ({}));
if (!createdRes.ok) {
  console.error('Création refusée:', metaError(created, createdRes.status));
  process.exit(1);
}

console.log(JSON.stringify({
  name: templateName,
  status: created.status ?? 'submitted',
  id: created.id ?? null,
  category: created.category ?? 'UTILITY',
  bytes: video.length,
}));
