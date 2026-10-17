/**
 * Parcours organisateur — créer un mariage jusqu'à la publication.
 * Rien n'est laissé en brouillon : catégorie, gestion, événement, photo, accès, crédits, publication.
 *
 * Usage: node scripts/organizer-mariage-journey.mjs
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

function loadEnv() {
  const path = resolve(root, '.env');
  const out = {};
  if (!existsSync(path)) return out;
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 1) continue;
    out[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

function step(n, label) {
  console.log(`\n${n}. ${label}`);
}

const env = { ...process.env, ...loadEnv() };
const url = env.VITE_SUPABASE_URL || env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = env.VITE_SUPABASE_ANON_KEY || env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const email = env.TEST_USER_EMAIL ?? 'organisateur@invora.test';
const password = env.TEST_USER_PASSWORD ?? 'InvoraTest2026!';

if (!url || !anonKey) {
  console.error('Manque l’URL Supabase ou la clé anon.');
  process.exit(1);
}

const COVER_FILE = resolve(
  root,
  'apps/mobile/assets/mother-cards/famille-celebrations/mariage/mother-mariage.jpg',
);

const MARIES = { a: 'Awa Ndiaye', b: 'Moussa Diallo' };
const TITLE = `Mariage de ${MARIES.a.split(' ')[0]} & ${MARIES.b.split(' ')[0]}`;
const STARTS_AT = '2026-12-19T16:00:00.000Z';
const VENUE = 'King Fahd Palace';
const ADDRESS = 'Route de la Corniche Ouest, Dakar, Sénégal';
const LAT = 14.7489;
const LNG = -17.4936;

/** Rôles du mariage — chacun a une quantité, rien n’est laissé à créer ensuite. */
const ACCESS = [
  { code: 'famille', label: 'Famille', group: 'guest', quantity: 12 },
  { code: 'standard', label: 'Invité', group: 'guest', quantity: 40 },
  { code: 'vip', label: 'VIP', group: 'guest', quantity: 8 },
  { code: 'vvip', label: 'VVIP', group: 'guest', quantity: 4 },
  { code: 'staff', label: 'Staff', group: 'guest', quantity: 4 },
  { code: 'scanner', label: 'Scanner', group: 'team', quantity: 2 },
  { code: 'reception', label: 'Accueil', group: 'team', quantity: 2 },
];

const billed = ACCESS.reduce((sum, row) => sum + row.quantity, 0);

function accessPayload() {
  const row = (item) => ({
    code: item.code,
    label: item.label,
    group: item.group,
    enabled: true,
    quantity: item.quantity,
  });
  return {
    guest: ACCESS.filter((item) => item.group === 'guest').map(row),
    team: ACCESS.filter((item) => item.group === 'team').map(row),
  };
}

function description() {
  const body = [
    '[Mariage]',
    '[signature:voute_des_promesses]',
    'Cérémonie et réception.',
    `Tenue : traditionnelle et soirée.`,
  ].join('\n');
  const tags = [
    '[category_label:Mariage]',
    '[category_slug:mariage]',
    '[organizer:INVORA]',
    `[celebrant1:${MARIES.a}]`,
    `[celebrant2:${MARIES.b}]`,
    '[management:solo]',
    '[pack_theme:#C4A574]',
    '[pack_theme_name:Champagne or]',
    '[subtitle:Voûte des Promesses]',
    '[dress_code:Tenue traditionnelle]',
    '[guest_notes:Arrivée 30 minutes avant la cérémonie]',
  ];
  return `${body}\n${tags.join('\n')}`;
}

const userClient = createClient(url, anonKey, { auth: { persistSession: false } });

step(1, 'Connexion organisateur');
const { data: signIn, error: signErr } = await userClient.auth.signInWithPassword({ email, password });
if (signErr || !signIn.session) {
  console.error('Connexion impossible:', signErr?.message ?? 'session vide');
  process.exit(2);
}
const organizerId = signIn.session.user.id;
console.log('  compte:', email);

step(2, 'Catégorie — Mariage, Voûte des Promesses');
console.log('  variante: voute_des_promesses');

step(3, 'Gestion — solo');

step(4, 'Événement');
console.log('  titre:', TITLE);
console.log('  mariés:', `${MARIES.a} & ${MARIES.b}`);
console.log('  date: 19 décembre 2026, 16:00');
console.log('  lieu:', `${VENUE}, ${ADDRESS}`);

step(5, 'Photo — Mother Card Mariage');
if (!existsSync(COVER_FILE)) {
  console.error('Couverture introuvable:', COVER_FILE);
  process.exit(1);
}
const coverBytes = readFileSync(COVER_FILE);
const coverPath = `${organizerId}/covers/mariage-${Date.now()}.jpg`;
const { error: uploadErr } = await userClient.storage.from('event-media').upload(coverPath, coverBytes, {
  upsert: true,
  contentType: 'image/jpeg',
});
if (uploadErr) {
  console.error('Upload couverture:', uploadErr.message);
  process.exit(1);
}
const { data: coverPublic } = userClient.storage.from('event-media').getPublicUrl(coverPath);
const coverUrl = coverPublic.publicUrl;
console.log('  couverture envoyée');

step(6, 'Accès');
for (const item of ACCESS) {
  console.log(`  ${item.label}: ${item.quantity}`);
}
console.log('  total à réserver:', billed);

step(7, 'Crédits');
const { data: wallet, error: walletErr } = await userClient.rpc('get_credit_wallet_summary');
if (walletErr) {
  console.error('Portefeuille:', walletErr.message);
  process.exit(1);
}
const remaining = Number(wallet?.remaining ?? 0);
console.log('  disponibles:', remaining);
if (remaining < billed) {
  const need = billed - remaining;
  const { error: claimErr } = await userClient.rpc('claim_test_credits', { p_credits: need });
  if (claimErr) {
    console.error('Recharge test impossible:', claimErr.message);
    process.exit(1);
  }
  console.log('  recharge test:', need);
}

step(8, 'Création de l’événement');
const { data: eventId, error: createErr } = await userClient.rpc('create_experience', {
  p_title: TITLE,
  p_universe: 'inviter',
  p_visibility: 'private',
  p_description: description(),
  p_location: `${VENUE}, ${ADDRESS}`,
  p_starts_at: STARTS_AT,
  p_ends_at: null,
  p_cover_url: coverUrl,
  p_capacity: billed,
  p_creative_category: 'mariage',
  p_location_lat: LAT,
  p_location_lng: LNG,
  p_location_place_id: 'king-fahd-palace-dakar',
  p_location_address: ADDRESS,
  p_selected_variant: 'voute_des_promesses',
  p_access_types: accessPayload(),
});

if (createErr || !eventId) {
  console.error('Création:', createErr?.message ?? 'identifiant vide');
  process.exit(1);
}
console.log('  id:', eventId);

async function dropDraft() {
  await userClient.rpc('release_event_credit_reservation', { p_event_id: eventId });
  const { error } = await userClient.from('events').delete().eq('id', eventId);
  if (error) {
    await userClient.rpc('archive_experience', { p_event_id: eventId });
  }
}

step(9, 'Gouvernance — mode solo');
const { error: govErr } = await userClient.rpc('finalize_event_governance', {
  p_event_id: eventId,
  p_management_mode: 'solo',
  p_collaborators: [],
});
if (govErr) {
  console.error('Gouvernance:', govErr.message);
  await dropDraft();
  process.exit(1);
}

step(10, 'Réserve des crédits');
const { data: reserved, error: reserveErr } = await userClient.rpc('reserve_event_credits', {
  p_event_id: eventId,
  p_amount: billed,
});
if (reserveErr || reserved?.ok !== true) {
  console.error('Réserve:', reserveErr?.message ?? reserved?.reason ?? 'refusée');
  await dropDraft();
  process.exit(1);
}
console.log('  réservés:', reserved.reserved ?? billed);

step(11, 'Publication');
const { error: pubErr } = await userClient.rpc('publish_experience', { p_event_id: eventId });
if (pubErr) {
  console.error('Publication:', pubErr.message);
  await userClient.rpc('release_event_credit_reservation', { p_event_id: eventId });
  await dropDraft();
  process.exit(1);
}

step(12, 'Vérification — rien n’est resté à créer');
const { data: row, error: selErr } = await userClient
  .from('events')
  .select('id, slug, title, status, capacity, creative_category, cover_url, starts_at, location')
  .eq('id', eventId)
  .single();

if (selErr || !row) {
  console.error('Lecture:', selErr?.message ?? 'événement introuvable');
  process.exit(1);
}

const missing = [];
if (row.status !== 'published' && row.status !== 'live') missing.push('statut');
if (row.creative_category !== 'mariage') missing.push('catégorie');
if (!row.cover_url) missing.push('photo');
if (!row.starts_at) missing.push('date');
if (!row.location) missing.push('lieu');
if (Number(row.capacity) !== billed) missing.push('accès');

if (missing.length) {
  console.error('Incomplet:', missing.join(', '));
  process.exit(1);
}

console.log('\nMariage publié.');
console.log('  titre:', row.title);
console.log('  slug:', row.slug);
console.log('  statut:', row.status);
console.log('  capacité:', row.capacity);
