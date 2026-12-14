/**
 * Soumet les deux modèles utility officiels : image et vidéo.
 * Ne modifie pas les modèles déjà approuvés. N'affiche pas le jeton.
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

async function upload(filePath, fileName, fileType) {
  const bytes = fs.readFileSync(filePath);
  const sessionRes = await fetch(
    `https://graph.facebook.com/v25.0/${appId}/uploads?file_name=${encodeURIComponent(fileName)}&file_length=${bytes.length}&file_type=${encodeURIComponent(fileType)}`,
    { method: 'POST', headers: { Authorization: `Bearer ${token}` } },
  );
  const session = await sessionRes.json().catch(() => ({}));
  if (!sessionRes.ok || !session.id) {
    throw new Error(`envoi refusé ${fileName}: ${metaError(session, sessionRes.status)}`);
  }
  const uploadRes = await fetch(`https://graph.facebook.com/v25.0/${session.id}`, {
    method: 'POST',
    headers: {
      Authorization: `OAuth ${token}`,
      file_offset: '0',
      'Content-Type': 'application/octet-stream',
    },
    body: bytes,
  });
  const uploaded = await uploadRes.json().catch(() => ({}));
  if (!uploadRes.ok || !uploaded.h) {
    throw new Error(`fichier non accepté ${fileName}: ${metaError(uploaded, uploadRes.status)}`);
  }
  return uploaded.h;
}

async function createTemplate(name, format, handle) {
  const createdRes = await fetch(`https://graph.facebook.com/v25.0/${wabaId}/message_templates`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      language: 'fr',
      category: 'UTILITY',
      parameter_format: 'POSITIONAL',
      components: [
        {
          type: 'HEADER',
          format,
          example: { header_handle: [handle] },
        },
        {
          type: 'BODY',
          text: body,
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
    throw new Error(`création refusée ${name}: ${metaError(created, createdRes.status)}`);
  }
  return {
    name,
    status: created.status ?? 'submitted',
    id: created.id ?? null,
    category: created.category ?? 'UTILITY',
  };
}

const imageHandle = await upload('public/brand/invora-acces-officiel.jpg', 'invora-acces-officiel.jpg', 'image/jpeg');
const videoHandle = await upload('public/brand/invora-acces-motion.mp4', 'invora-acces-motion.mp4', 'video/mp4');
const image = await createTemplate('invora_acces_image', 'IMAGE', imageHandle);
const video = await createTemplate('invora_acces_video', 'VIDEO', videoHandle);
console.log(JSON.stringify({ image, video }));
