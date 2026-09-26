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
const name = (process.env.WHATSAPP_TEMPLATE_INVITE ?? 'invora_invitation').trim();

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

const phone = await graph(
  `https://graph.facebook.com/v25.0/${phoneId}?fields=whatsapp_business_account,display_phone_number,verified_name`,
  { headers },
);
const wabaId =
  process.env.WHATSAPP_BUSINESS_ACCOUNT_ID?.trim() ||
  phone.json?.whatsapp_business_account?.id ||
  '';

if (!phone.ok || !wabaId) {
  const msg = phone.json?.error?.message ?? `http_${phone.status}`;
  console.error('WhatsApp Manager injoignable:', msg);
  process.exit(1);
}

const existing = await graph(
  `https://graph.facebook.com/v25.0/${wabaId}/message_templates?name=${encodeURIComponent(name)}&limit=20`,
  { headers },
);
const rows = Array.isArray(existing.json?.data) ? existing.json.data : [];
const match = rows.find((row) => row.name === name && (row.language === lang || row.language?.code === lang));
if (match) {
  console.log(`WhatsApp Manager : ${name} existe déjà — ${match.status ?? 'statut inconnu'}.`);
  process.exit(0);
}

const created = await graph(`https://graph.facebook.com/v25.0/${wabaId}/message_templates`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    name,
    language: lang,
    category: 'UTILITY',
    allow_category_change: true,
    parameter_format: 'POSITIONAL',
    components: [
      {
        type: 'BODY',
        text: '{{1}}, voici votre accès pour {{2}}.\n\n{{3}}',
        example: {
          body_text: [
            ['Aminata', 'Votre événement', 'https://my-invitation-pass-main.vercel.app/i/demo'],
          ],
        },
      },
    ],
  }),
});

if (!created.ok) {
  const msg = created.json?.error?.message ?? `http_${created.status}`;
  if (/already exists|already been created/i.test(msg)) {
    console.log(`WhatsApp Manager : ${name} déjà créé — attends Approuvé.`);
    process.exit(0);
  }
  console.error('Création refusée:', msg);
  process.exit(1);
}

console.log(
  `WhatsApp Manager : ${name} soumis (${created.json.status ?? created.json.id ?? 'ok'}). Attends Approuvé.`,
);
