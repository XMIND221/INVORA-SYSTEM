/**
 * Crée le modèle utility invora_invitation dans WhatsApp Manager (Graph API).
 * Charge supabase/functions/.env.whatsapp puis .env — ne jamais afficher le token.
 *
 *   node scripts/create-whatsapp-invite-template.mjs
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
loadEnvFile('supabase/functions/.env');

const token = (process.env.WHATSAPP_ACCESS_TOKEN ?? '').trim();
const phoneId = (process.env.WHATSAPP_PHONE_NUMBER_ID ?? '1281749435025844').trim();
const lang = (process.env.WHATSAPP_TEMPLATE_LANG ?? 'fr').trim() || 'fr';
const configured = (process.env.WHATSAPP_TEMPLATE_INVITE ?? '').trim();
const name = configured.endsWith('_bouton') ? configured : 'invora_invitation_bouton';

if (!token) {
  console.error('WHATSAPP_ACCESS_TOKEN manquant dans supabase/functions/.env.whatsapp');
  process.exit(1);
}

const headers = {
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
};

async function graph(url, init) {
  const res = await fetch(url, init);
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, json };
}

const configuredWaba = process.env.WHATSAPP_BUSINESS_ACCOUNT_ID?.trim() || '';
let wabaId = configuredWaba;
if (!wabaId) {
  const phone = await graph(
    `https://graph.facebook.com/v25.0/${phoneId}?fields=id,display_phone_number,verified_name`,
    { headers },
  );
  if (!phone.ok) {
    const msg = phone.json?.error?.message ?? `http_${phone.status}`;
    console.error('WhatsApp Manager injoignable:', msg);
    process.exit(1);
  }
  wabaId = phone.json?.whatsapp_business_account?.id || '';
}

if (!wabaId) {
  console.error('WhatsApp Manager injoignable: compte WhatsApp absent');
  process.exit(1);
}

const numbers = await graph(
  `https://graph.facebook.com/v25.0/${wabaId}/phone_numbers?fields=id,verified_name&limit=5`,
  { headers },
);
const phoneRows = Array.isArray(numbers.json?.data) ? numbers.json.data : [];
const resolvedPhoneId = phoneRows.find((row) => row.id === phoneId)?.id || phoneRows[0]?.id || phoneId;
if (!numbers.ok || !resolvedPhoneId) {
  const msg = numbers.json?.error?.message ?? `http_${numbers.status}`;
  console.error('Numéro WhatsApp introuvable:', msg);
  process.exit(1);
}
console.log(`Numéro WhatsApp : ${resolvedPhoneId}`);

const templates = [
  {
    name,
    body: 'Bonjour {{1}}, votre accès INVORA pour {{2}} est prêt. Ouvrez-le avec le bouton ci-dessous.',
    button: 'Voir mon accès',
    example: 'https://invora-claim.vercel.app/i/demo',
    sample: ['Aminata', 'Mariage de Awa et Moussa'],
  },
  {
    name: 'invora_rappel_bouton',
    body: 'Bonjour {{1}}, le rappel INVORA pour {{2}} est prêt. Ouvrez-le avec le bouton ci-dessous.',
    button: 'Voir mon accès',
    example: 'https://invora-claim.vercel.app/i/demo',
    sample: ['Aminata', 'Mariage de Awa et Moussa'],
  },
  {
    name: 'invora_billet_bouton',
    body: 'Bonjour {{1}}, votre billet INVORA pour {{2}} est prêt. Ouvrez-le avec le bouton ci-dessous.',
    button: 'Voir mon billet',
    example: 'https://invora-claim.vercel.app/billetterie/demo',
    sample: ['Aminata', 'Concert'],
  },
  {
    name: 'invora_lien_bouton',
    body: 'Bonjour {{1}}, votre page INVORA pour {{2}} est prête. Ouvrez-la avec le bouton ci-dessous.',
    button: 'Voir mon accès',
    example: 'https://invora-claim.vercel.app/explorer/etablissement/demo',
    sample: ['Aminata', 'INVORA'],
  },
];

function metaError(json, status) {
  const err = json?.error ?? {};
  return [err.message, err.error_user_msg, err.error_subcode]
    .filter(Boolean)
    .join(' | ')
    .replace(/EAA[A-Za-z0-9]+/g, '')
    .slice(0, 400) || `http_${status}`;
}

for (const template of templates) {
  const existing = await graph(
    `https://graph.facebook.com/v25.0/${wabaId}/message_templates?name=${encodeURIComponent(template.name)}&limit=20`,
    { headers },
  );
  const rows = Array.isArray(existing.json?.data) ? existing.json.data : [];
  const match = rows.find(
    (row) => row.name === template.name && (row.language === lang || row.language?.code === lang),
  );
  if (match) {
    console.log(`WhatsApp Manager : ${template.name} existe déjà — ${match.status ?? 'statut inconnu'}.`);
    continue;
  }

  const created = await graph(`https://graph.facebook.com/v25.0/${wabaId}/message_templates`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: template.name,
      language: lang,
      category: 'UTILITY',
      allow_category_change: true,
      parameter_format: 'POSITIONAL',
      components: [
        {
          type: 'BODY',
          text: template.body,
          example: { body_text: [template.sample] },
        },
        {
          type: 'BUTTONS',
          buttons: [
            {
              type: 'URL',
              text: template.button,
              url: 'https://invora-claim.vercel.app/{{1}}',
              example: [template.example],
            },
          ],
        },
      ],
    }),
  });

  if (!created.ok) {
    const msg = metaError(created.json, created.status);
    if (/already exists|already been created/i.test(msg)) {
      console.log(`WhatsApp Manager : ${template.name} déjà créé — attends Approuvé.`);
      continue;
    }
    console.error(`Création refusée (${template.name}):`, msg);
    process.exit(1);
  }

  console.log(
    `WhatsApp Manager : ${template.name} soumis (${created.json.status ?? created.json.id ?? 'ok'}). Attends Approuvé.`,
  );
}
