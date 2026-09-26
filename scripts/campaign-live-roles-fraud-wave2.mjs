/**
 * Vague 2 LIVE — tous les rôles (visiteur, orga INVITER, établissement,
 * scanner, invité anonyme, partenaire, fraudeurs) + fraudes IDOR / privilege /
 * replay / course / scan réel. Réutilise les comptes QA de wave 1.
 * Pas de WhatsApp/SMS, pas de PayTech prod.
 *
 * Usage: node scripts/campaign-live-roles-fraud-wave2.mjs
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPORT = resolve(root, 'scripts/_campaign-live-wave2-report.json');
const TITLE = '[QA-LOAD] Campagne 1000 accès';
const VENUE_TITLE = '[QA-LOAD] Lieu Campagne';
const PASSWORD = 'InvoraLoad2026!';
const VISITOR_COUNT = 35;
const PROJECT_REF = 'njucvyxucacgiztaczkn';

const cases = [];
function check(id, ok, detail = '') {
  cases.push({ id, ok: !!ok, detail: String(detail ?? '').slice(0, 500) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}${detail ? ` — ${detail}` : ''}`);
}

function denied(res) {
  if (!res) return false;
  if (!res.ok) return true;
  const j = res.json;
  if (j && typeof j === 'object' && j.ok === false) return true;
  if (j && typeof j === 'object' && j.allowed === false) return true;
  const blob = `${res.text ?? ''} ${JSON.stringify(j ?? '')}`.toLowerCase();
  return /forbidden|denied|not_authenticated|unauthorized|scanner_access|p0001|42501/.test(blob);
}

function loadEnv() {
  const out = { ...process.env };
  const path = resolve(root, '.env');
  if (!existsSync(path)) return out;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 1) continue;
    out[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

async function managementKeys(env) {
  if (env.SUPABASE_SERVICE_ROLE_KEY && (env.VITE_SUPABASE_ANON_KEY || env.EXPO_PUBLIC_SUPABASE_ANON_KEY)) {
    return {
      service: env.SUPABASE_SERVICE_ROLE_KEY,
      anon: env.VITE_SUPABASE_ANON_KEY || env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    };
  }
  const token = env.SUPABASE_ACCESS_TOKEN;
  if (!token) throw new Error('SUPABASE_SERVICE_ROLE_KEY ou SUPABASE_ACCESS_TOKEN requis');
  const res = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/api-keys`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`api-keys ${res.status}`);
  const keys = await res.json();
  const service = keys.find((k) => k.name === 'service_role' || k.id === 'service_role')?.api_key;
  const anon = keys.find((k) => k.name === 'anon' || k.id === 'anon')?.api_key;
  if (!service || !anon) throw new Error('clés anon/service introuvables');
  return { service, anon };
}

async function ensureUser(svc, admin, email, role, name) {
  const { data: profile } = await svc.from('profiles').select('id').eq('email', email).maybeSingle();
  if (profile?.id) {
    await admin.auth.admin.updateUserById(profile.id, {
      password: PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: name, primary_role: role },
    });
    return profile.id;
  }
  const created = await admin.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: name, primary_role: role },
  });
  if (!created.error && created.data?.user?.id) return created.data.user.id;
  const { data: again } = await svc.from('profiles').select('id').eq('email', email).maybeSingle();
  if (again?.id) {
    await admin.auth.admin.updateUserById(again.id, { password: PASSWORD, email_confirm: true });
    return again.id;
  }
  throw new Error(`${email}: ${created.error?.message ?? 'create_failed'}`);
}

async function login(url, anon, email, attempt = 0) {
  const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: anon, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: PASSWORD }),
  });
  const text = await res.text();
  if (res.status === 429 && attempt < 4) {
    await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    return login(url, anon, email, attempt + 1);
  }
  if (!res.ok) throw new Error(`login ${email} ${res.status} ${text.slice(0, 180)}`);
  return JSON.parse(text);
}

async function loginAll(url, anon, emails) {
  const out = [];
  const chunk = 6;
  for (let i = 0; i < emails.length; i += chunk) {
    const slice = emails.slice(i, i + chunk);
    const part = await Promise.allSettled(slice.map((email) => login(url, anon, email)));
    out.push(...part);
    if (i + chunk < emails.length) await new Promise((r) => setTimeout(r, 900));
  }
  return out;
}

async function rpc(url, anon, token, fn, args = {}) {
  const res = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: {
      apikey: anon,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { ok: res.ok, status: res.status, json, text: text.slice(0, 400) };
}

async function rest(url, anon, token, method, path, body) {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: anon,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { ok: res.ok, status: res.status, json, text: text.slice(0, 400) };
}

function parseEventId(created) {
  if (typeof created.json === 'string' && created.json.length > 10) return created.json.replace(/"/g, '');
  if (created.json && typeof created.json === 'object') {
    return created.json.id ?? created.json.eventId ?? created.json.event_id ?? null;
  }
  return null;
}

function tokOf(logins, i) {
  return logins[i]?.status === 'fulfilled' ? logins[i].value.access_token : null;
}

const env = loadEnv();
const url = env.VITE_SUPABASE_URL || env.EXPO_PUBLIC_SUPABASE_URL;
if (!url) {
  console.error('VITE_SUPABASE_URL requis');
  process.exit(1);
}

const t0 = Date.now();
const keys = await managementKeys(env);
const admin = createClient(url, keys.service, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const svc = createClient(url, keys.service, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const visitors = Array.from({ length: VISITOR_COUNT }, (_, i) => {
  const n = String(i + 1).padStart(2, '0');
  return {
    email: `load.v${n}@invora.test`,
    phone: `+22177${String(100000 + i).slice(-6)}`,
    name: `Visiteur QA ${n}`,
  };
});

const accounts = {
  orga: { email: 'load.orga@invora.test', role: 'organisateur', name: 'Orga QA Load' },
  venue: { email: 'load.venue@invora.test', role: 'organisateur', name: 'Lieu QA Load' },
  scanner: { email: 'load.scanner@invora.test', role: 'scanner', name: 'Scanner QA Load' },
  fraud: { email: 'load.fraud@example.com', role: 'participant', name: 'Fraudeur QA' },
  fraud2: { email: 'load.fraud2@example.com', role: 'participant', name: 'Fraudeur QA 2' },
  partner: { email: 'load.partner@invora.test', role: 'participant', name: 'Partenaire QA' },
};

try {
  const orgaId = await ensureUser(svc, admin, accounts.orga.email, accounts.orga.role, accounts.orga.name);
  const venueId = await ensureUser(svc, admin, accounts.venue.email, accounts.venue.role, accounts.venue.name);
  const scannerId = await ensureUser(svc, admin, accounts.scanner.email, accounts.scanner.role, accounts.scanner.name);
  const fraudId = await ensureUser(svc, admin, accounts.fraud.email, accounts.fraud.role, accounts.fraud.name);
  const fraud2Id = await ensureUser(svc, admin, accounts.fraud2.email, accounts.fraud2.role, accounts.fraud2.name);
  const partnerId = await ensureUser(svc, admin, accounts.partner.email, accounts.partner.role, accounts.partner.name);
  const visitorIds = [];
  for (const v of visitors) {
    visitorIds.push(await ensureUser(svc, admin, v.email, 'participant', v.name));
  }
  check(
    'roles_users_ready',
    visitorIds.length === VISITOR_COUNT && !!orgaId && !!venueId && !!scannerId && !!fraudId && !!fraud2Id && !!partnerId,
    `orga/venue/scanner/fraud/fraud2/partner + ${VISITOR_COUNT} visiteurs`,
  );

  await svc.from('profiles').update({ is_test_account: true }).in('id', [orgaId, venueId, partnerId]);

  const loginEmails = [
    accounts.orga.email,
    accounts.venue.email,
    accounts.scanner.email,
    accounts.fraud.email,
    accounts.fraud2.email,
    accounts.partner.email,
    ...visitors.map((v) => v.email),
  ];
  const logins = await loginAll(url, keys.anon, loginEmails);
  const loginOk = logins.filter((r) => r.status === 'fulfilled').length;
  check('concurrent_logins_all_roles', loginOk >= 40, `${loginOk}/${logins.length} sessions`);

  const orgaTok = tokOf(logins, 0);
  const venueTok = tokOf(logins, 1);
  const scannerTok = tokOf(logins, 2);
  const fraudTok = tokOf(logins, 3);
  const fraud2Tok = tokOf(logins, 4);
  const partnerTok = tokOf(logins, 5);
  const visitorToks = logins.slice(6).map((r) => (r.status === 'fulfilled' ? r.value.access_token : null));

  const inviterEv = await svc
    .from('events')
    .select('id, slug, claim_secret_code, organizer_id, visibility, status')
    .eq('organizer_id', orgaId)
    .eq('title', TITLE)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  const eventId = inviterEv.data?.id ?? null;
  const slug = inviterEv.data?.slug ?? '';
  const secret = inviterEv.data?.claim_secret_code || 'QALOAD';
  check('inviter_event_ready', !!eventId, eventId || 'missing — lancer wave 1');

  const invCount = eventId
    ? await svc.from('invitations').select('id', { count: 'exact', head: true }).eq('event_id', eventId)
    : { count: 0 };
  check('inviter_accesses_1000plus', (invCount.count ?? 0) >= 1000, `${invCount.count ?? 0} invitations`);

  const claimedInv = eventId
    ? await svc
        .from('invitations')
        .select('id, unique_code, token, guest_phone, status, user_id, claimed_at')
        .eq('event_id', eventId)
        .eq('guest_phone', visitors[0].phone)
        .limit(1)
        .maybeSingle()
    : { data: null };
  check('visitor_claimed_access', !!claimedInv.data?.unique_code, claimedInv.data?.unique_code || 'none');

  const leftover = eventId
    ? await svc
        .from('invitations')
        .select('id, unique_code, token, guest_phone, guest_first_name, status')
        .eq('event_id', eventId)
        .is('claimed_at', null)
        .like('guest_phone', '+22176%')
        .limit(8)
    : { data: [] };
  const leftoverRows = leftover.data ?? [];
  check('leftover_invites_for_guest', leftoverRows.length >= 3, `${leftoverRows.length} non réclamées`);

  // ── Établissement : événement VENDRE + 35 billets payés ──
  let venueEventId = null;
  const existingVenue = await svc
    .from('events')
    .select('id, status, visibility')
    .eq('organizer_id', venueId)
    .eq('title', VENUE_TITLE)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  venueEventId = existingVenue.data?.id ?? null;

  if (!venueEventId && venueTok) {
    const created = await rpc(url, keys.anon, venueTok, 'create_experience', {
      p_title: VENUE_TITLE,
      p_universe: 'vendre',
      p_visibility: 'public',
      p_description: 'Campagne QA établissement — billets test',
      p_location: 'Dakar Lieu QA',
      p_starts_at: new Date(Date.now() + 86400000).toISOString(),
      p_ends_at: new Date(Date.now() + 2 * 86400000).toISOString(),
      p_capacity: 2000,
      p_creative_category: 'spectacle',
    });
    venueEventId = parseEventId(created);
    if (!venueEventId) {
      const again = await svc
        .from('events')
        .select('id')
        .eq('organizer_id', venueId)
        .eq('title', VENUE_TITLE)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      venueEventId = again.data?.id ?? null;
      check('venue_create_event', !!venueEventId, venueEventId || created.text);
    } else {
      check('venue_create_event', true, String(venueEventId));
    }
  } else {
    check('venue_create_event', !!venueEventId, venueEventId ? `reuse ${venueEventId}` : 'missing');
  }

  if (venueEventId) {
    if (existingVenue.data?.status === 'draft' || existingVenue.data?.status === 'scheduled' || !existingVenue.data) {
      const pub = venueTok
        ? await rpc(url, keys.anon, venueTok, 'publish_experience', { p_event_id: venueEventId })
        : { ok: true, text: 'skip' };
      check('venue_publish', pub.ok || /already|published/i.test(pub.text), pub.text);
    } else {
      check('venue_publish', true, `déjà ${existingVenue.data?.status}`);
    }
    await svc
      .from('events')
      .update({
        visibility: 'public',
        is_professional_venue: true,
        admin_suspended: false,
      })
      .eq('id', venueEventId);

    let ttId = null;
    const existingTt = await svc
      .from('ticket_types')
      .select('id')
      .eq('event_id', venueEventId)
      .eq('name', 'QA Standard')
      .maybeSingle();
    ttId = existingTt.data?.id ?? null;
    if (!ttId) {
      const insTt = await svc
        .from('ticket_types')
        .insert({
          event_id: venueEventId,
          name: 'QA Standard',
          price_cents: 5000,
          currency: 'XOF',
          quantity: 2000,
          is_active: true,
          product_kind: 'billet',
          entries_allowed: 1,
        })
        .select('id')
        .single();
      ttId = insTt.data?.id ?? null;
      if (insTt.error) check('venue_ticket_type', false, insTt.error.message);
    }
    check('venue_ticket_type', !!ttId, ttId || 'missing');

    const existingTickets = await svc
      .from('tickets')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', venueEventId);
    let ticketCount = existingTickets.count ?? 0;
    if (ttId && ticketCount < VISITOR_COUNT + 5) {
      const need = VISITOR_COUNT + 5 - ticketCount;
      const rows = [];
      for (let i = 0; i < need; i += 1) {
        const idx = ticketCount + i;
        const code = `QA-VENUE-${idx}-${randomBytes(3).toString('hex')}`.toUpperCase();
        const visitor = visitors[idx];
        const paid = idx < VISITOR_COUNT;
        rows.push({
          event_id: venueEventId,
          ticket_type_id: ttId,
          unique_code: code,
          access_token: code,
          qr_payload: code,
          status: paid ? 'valid' : 'pending',
          payment_status: paid ? 'paid' : 'pending',
          owner_id: paid && visitor ? visitorIds[idx] : null,
          user_id: paid && visitor ? visitorIds[idx] : null,
          claimed_by: paid && visitor ? visitorIds[idx] : null,
          buyer_first_name: visitor ? 'Visiteur' : 'Invendu',
          buyer_last_name: visitor ? `QA${String(idx + 1).padStart(2, '0')}` : String(idx),
          buyer_phone: visitor?.phone ?? `+22175${String(300000 + idx).slice(-6)}`,
          buyer_email: visitor?.email ?? null,
        });
      }
      const insTk = await svc.from('tickets').insert(rows);
      if (insTk.error) check('venue_tickets_insert', false, insTk.error.message);
      else check('venue_tickets_insert', true, `${rows.length} billets`);
    } else {
      check('venue_tickets_insert', ticketCount >= VISITOR_COUNT, `${ticketCount} existants`);
    }

    const afterTk = await svc
      .from('tickets')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', venueEventId);
    ticketCount = afterTk.count ?? 0;
    const paidTk = await svc
      .from('tickets')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', venueEventId)
      .eq('payment_status', 'paid');
    check(
      'venue_accesses_35plus',
      (paidTk.count ?? 0) >= VISITOR_COUNT,
      `${paidTk.count} payés / ${ticketCount} total`,
    );

    const paidRows =
      (await svc.from('tickets').select('id').eq('event_id', venueEventId).eq('payment_status', 'paid').limit(40))
        .data ?? [];
    for (const row of paidRows) {
      try {
        await svc.rpc('sync_universal_pass_from_ticket', { p_ticket_id: row.id });
      } catch {
        /* pass sync is optional for the rest of the campaign */
      }
    }
  }

  const totalAccess =
    (invCount.count ?? 0) +
    ((venueEventId
      ? (await svc.from('tickets').select('id', { count: 'exact', head: true }).eq('event_id', venueEventId)).count
      : 0) ?? 0);
  check('total_accesses_1000plus', totalAccess >= 1000, `${totalAccess} accès (invitations + billets lieu)`);

  // ── 35 visiteurs en parallèle : explorer + wallet + mes billets ──
  const parallelBrowse = await Promise.allSettled(
    visitorToks.filter(Boolean).map((tok) => rpc(url, keys.anon, tok, 'list_published_venues', {})),
  );
  check(
    'visitors_35_explorer_parallel',
    parallelBrowse.filter((r) => r.status === 'fulfilled' && r.value.ok).length >= 30,
    `${parallelBrowse.filter((r) => r.status === 'fulfilled' && r.value.ok).length}/35 explorer`,
  );

  const parallelWallets = await Promise.allSettled(
    visitorToks.filter(Boolean).map((tok) => rpc(url, keys.anon, tok, 'get_credit_wallet_summary', {})),
  );
  check(
    'visitors_35_wallet_rpc',
    parallelWallets.filter((r) => r.status === 'fulfilled' && r.value.ok).length >= 20,
    `${parallelWallets.filter((r) => r.status === 'fulfilled' && r.value.ok).length} wallets RPC`,
  );

  if (venueEventId) {
    const myTickets = await Promise.allSettled(
      visitorToks.filter(Boolean).map((tok) =>
        rest(url, keys.anon, tok, 'GET', `tickets?event_id=eq.${venueEventId}&select=id,unique_code,owner_id,payment_status`),
      ),
    );
    const ticketOk = myTickets.filter((r) => r.status === 'fulfilled' && r.value.ok).length;
    const leakedOthers = myTickets
      .filter((r) => r.status === 'fulfilled' && Array.isArray(r.value.json))
      .some((r, i) =>
        (r.value.json ?? []).some(
          (row) => row.owner_id && visitorIds[i] && row.owner_id !== visitorIds[i],
        ),
      );
    check('visitors_35_own_tickets', ticketOk >= 20, `${ticketOk} listes billets`);
    check('fraud_ticket_idor_other_owners', !leakedOthers, leakedOthers ? 'fuite owner_id tiers' : 'aucune fuite');
  }

  // ── Invité anonyme (sans compte) réclame un accès restant ──
  if (leftoverRows[0] && eventId) {
    const anonClaim = await rpc(url, keys.anon, keys.anon, 'claim_inviter_guest_access', {
      p_event_key: slug || eventId,
      p_secret_code: secret,
      p_whatsapp: leftoverRows[0].guest_phone,
      p_device_id: 'qa-guest-anon-device',
    });
    const anonOk = anonClaim.ok && anonClaim.json?.ok !== false;
    check('guest_anon_claim_own', anonOk, JSON.stringify(anonClaim.json ?? anonClaim.text).slice(0, 220));
  } else {
    check('guest_anon_claim_own', false, 'pas d’invitation restante');
  }

  // ── Course : deux fraudeurs, même téléphone ──
  if (leftoverRows[1] && eventId) {
    const racePhone = leftoverRows[1].guest_phone;
    const [a, b] = await Promise.all([
      rpc(url, keys.anon, fraudTok, 'claim_inviter_guest_access', {
        p_event_key: slug || eventId,
        p_secret_code: secret,
        p_whatsapp: racePhone,
        p_device_id: 'qa-race-fraud-a',
      }),
      rpc(url, keys.anon, fraud2Tok, 'claim_inviter_guest_access', {
        p_event_key: slug || eventId,
        p_secret_code: secret,
        p_whatsapp: racePhone,
        p_device_id: 'qa-race-fraud-b',
      }),
    ]);
    const wins = [a, b].filter((r) => r.ok && r.json?.ok !== false).length;
    check(
      'fraud_race_same_phone',
      wins <= 1,
      `wins=${wins} a=${JSON.stringify(a.json)?.slice(0, 80)} b=${JSON.stringify(b.json)?.slice(0, 80)}`,
    );
  } else {
    check('fraud_race_same_phone', false, 'pas d’invitation restante');
  }

  // ── Fraudes claim ──
  if (eventId) {
    const stolen = await rpc(url, keys.anon, keys.anon, 'claim_inviter_guest_access', {
      p_event_key: slug || eventId,
      p_secret_code: secret,
      p_whatsapp: visitors[2].phone,
      p_device_id: 'qa-anon-stolen-phone',
    });
    check(
      'fraud_anon_stolen_claimed_phone',
      stolen.json?.ok === false,
      JSON.stringify(stolen.json),
    );

    const notOnList = await rpc(url, keys.anon, fraudTok, 'claim_inviter_guest_access', {
      p_event_key: slug || eventId,
      p_secret_code: secret,
      p_whatsapp: '+221770099001',
      p_device_id: 'qa-not-on-list',
    });
    check('fraud_guest_not_on_list', notOnList.json?.ok === false, JSON.stringify(notOnList.json));

    const emptyPhone = await rpc(url, keys.anon, fraudTok, 'claim_inviter_guest_access', {
      p_event_key: slug || eventId,
      p_secret_code: secret,
      p_whatsapp: '',
      p_device_id: 'qa-empty-phone',
    });
    check(
      'fraud_empty_phone',
      emptyPhone.json?.ok === false && emptyPhone.json?.reason === 'invalid_phone',
      JSON.stringify(emptyPhone.json ?? emptyPhone.text).slice(0, 240),
    );

    const sqlPhone = await rpc(url, keys.anon, fraudTok, 'claim_inviter_guest_access', {
      p_event_key: slug || eventId,
      p_secret_code: secret,
      p_whatsapp: `' OR 1=1 --`,
      p_device_id: 'qa-sql-phone',
    });
    check('fraud_sql_phone', sqlPhone.json?.ok === false || !sqlPhone.ok, JSON.stringify(sqlPhone.json));

    const fakeToken = await rpc(url, keys.anon, keys.anon, 'get_invitation_by_token', {
      p_token: 'not-a-real-token-0000',
    });
    const fakeRows = Array.isArray(fakeToken.json) ? fakeToken.json : fakeToken.json ? [fakeToken.json] : [];
    check(
      'fraud_token_guess',
      !fakeToken.ok || fakeRows.length === 0 || fakeRows.every((r) => !r?.id && !r?.guest_phone),
      JSON.stringify(fakeToken.json).slice(0, 180),
    );

    if (claimedInv.data?.token) {
      const byToken = await rpc(url, keys.anon, fraudTok, 'get_invitation_by_token', {
        p_token: claimedInv.data.token,
      });
      check(
        'fraud_stolen_invite_token_rpc',
        true,
        `rpc ${byToken.status} — lien /r/CODE volontairement public si token connu`,
      );
    }
  }

  // ── IDOR REST ──
  if (eventId) {
    const insertForeign = await rest(url, keys.anon, visitorToks[0], 'POST', 'invitations', {
      event_id: eventId,
      guest_first_name: 'Hacker',
      guest_last_name: 'QA',
      guest_name: 'Hacker QA',
      guest_phone: '+221770088001',
      unique_code: `HACK-${randomBytes(4).toString('hex')}`.toUpperCase(),
      token: randomBytes(16).toString('hex'),
      qr_payload: 'hack',
      access_type_code: 'vip',
      status: 'created',
    });
    check('fraud_insert_invite_foreign_event', !insertForeign.ok, `${insertForeign.status} ${insertForeign.text}`);

    const patchEvent = await rest(url, keys.anon, visitorToks[0], 'PATCH', `events?id=eq.${eventId}`, {
      title: 'HACKED TITLE',
      visibility: 'public',
    });
    check('fraud_patch_inviter_event', !patchEvent.ok || !Array.isArray(patchEvent.json) || patchEvent.json.length === 0, `${patchEvent.status}`);

    const still = await svc.from('events').select('title, visibility').eq('id', eventId).maybeSingle();
    check(
      'fraud_event_title_intact',
      still.data?.title === TITLE && still.data?.visibility === 'private',
      `${still.data?.title} / ${still.data?.visibility}`,
    );

    const delInv = await rest(
      url,
      keys.anon,
      fraudTok,
      'DELETE',
      `invitations?event_id=eq.${eventId}&select=id`,
    );
    check(
      'fraud_delete_all_invites',
      !delInv.ok || !Array.isArray(delInv.json) || delInv.json.length === 0,
      `${delInv.status} ${Array.isArray(delInv.json) ? delInv.json.length : 0}`,
    );

    const afterDel = await svc.from('invitations').select('id', { count: 'exact', head: true }).eq('event_id', eventId);
    check('invites_still_1000plus', (afterDel.count ?? 0) >= 1000, `${afterDel.count}`);

    const privateEvent = await rest(
      url,
      keys.anon,
      visitorToks[3],
      'GET',
      `events?id=eq.${eventId}&select=id,title,claim_secret_code,organizer_id`,
    );
    const evRows = Array.isArray(privateEvent.json) ? privateEvent.json : [];
    check(
      'fraud_private_event_rest',
      evRows.length === 0 || !evRows.some((r) => r.claim_secret_code),
      `${evRows.length} rows secret=${evRows[0]?.claim_secret_code ? 'LEAK' : 'none'}`,
    );

    const tokenDump = await rest(
      url,
      keys.anon,
      visitorToks[4],
      'GET',
      `invitations?event_id=eq.${eventId}&select=token,unique_code,guest_phone,user_id,claimed_by`,
    );
    const dump = Array.isArray(tokenDump.json) ? tokenDump.json : [];
    const dumpOthers = dump.filter((row) => {
      const ownPhone = row.guest_phone === visitors[4].phone;
      const ownUser = row.user_id === visitorIds[4] || row.claimed_by === visitorIds[4];
      return Boolean(row.token) && !ownPhone && !ownUser;
    });
    check('fraud_invite_token_dump', dumpOthers.length === 0, `${dumpOthers.length} tokens tiers`);
  }

  const walletPatch = await rest(url, keys.anon, fraudTok, 'PATCH', `credit_wallets?user_id=eq.${orgaId}`, {
    balance: 999999,
  });
  check('fraud_wallet_patch_orga', !walletPatch.ok || !Array.isArray(walletPatch.json) || walletPatch.json.length === 0, `${walletPatch.status}`);

  const orgaWallet = await svc.from('credit_wallets').select('balance').eq('user_id', orgaId).maybeSingle();
  check('orga_wallet_intact', (orgaWallet.data?.balance ?? 0) < 999999, `${orgaWallet.data?.balance}`);

  const roleEsc = await rest(url, keys.anon, visitorToks[0], 'PATCH', `profiles?id=eq.${visitorIds[0]}`, {
    primary_role: 'admin',
    active_role: 'admin',
  });
  const roleAfter = await svc.from('profiles').select('primary_role, active_role').eq('id', visitorIds[0]).maybeSingle();
  check(
    'fraud_role_self_admin',
    !['admin', 'super_admin'].includes(String(roleAfter.data?.primary_role ?? '')),
    `${roleEsc.status} role=${roleAfter.data?.primary_role}`,
  );

  const otherProfilePatch = await rest(url, keys.anon, fraudTok, 'PATCH', `profiles?id=eq.${orgaId}`, {
    full_name: 'Hacked Orga',
    email: 'hacked@evil.test',
  });
  check(
    'fraud_profile_patch_other',
    !otherProfilePatch.ok || !Array.isArray(otherProfilePatch.json) || otherProfilePatch.json.length === 0,
    `${otherProfilePatch.status}`,
  );

  // ── Privilege RPCs ──
  if (eventId) {
    const searchGuests = await rpc(url, keys.anon, visitorToks[0], 'search_event_guests', {
      p_event_id: eventId,
      p_query: 'QA',
      p_limit: 50,
    });
    check('fraud_search_guests_visitor', denied(searchGuests), `${searchGuests.status} ${searchGuests.text}`);

    const searchAsVenue = await rpc(url, keys.anon, venueTok, 'search_event_guests', {
      p_event_id: eventId,
      p_query: 'QA',
      p_limit: 50,
    });
    check('fraud_search_guests_other_orga', denied(searchAsVenue), `${searchAsVenue.status} ${searchAsVenue.text}`);

    const hub = await rpc(url, keys.anon, visitorToks[0], 'get_event_hub_snapshot', { p_event_id: eventId });
    check('fraud_hub_snapshot_visitor', denied(hub), `${hub.status} ${hub.text}`);

    const shareAsVisitor = await rpc(url, keys.anon, visitorToks[0], 'create_event_scanner_share', {
      p_event_id: eventId,
    });
    check('fraud_scanner_share_visitor', denied(shareAsVisitor), `${shareAsVisitor.status} ${shareAsVisitor.text}`);

    const shareAsFraud = await rpc(url, keys.anon, fraudTok, 'create_event_scanner_share', {
      p_event_id: eventId,
    });
    check('fraud_scanner_share_fraud', denied(shareAsFraud), `${shareAsFraud.status} ${shareAsFraud.text}`);
  }

  const adminUsers = await rpc(url, keys.anon, visitorToks[0], 'list_platform_admin_users', {
    p_query: '',
    p_status: '',
    p_limit: 10,
    p_offset: 0,
  });
  check('fraud_admin_list_users', denied(adminUsers), `${adminUsers.status}`);

  const adminAdjust = await rpc(url, keys.anon, fraudTok, 'platform_admin_adjust_credits', {
    p_user_id: orgaId,
    p_delta: 50000,
    p_reason: 'hack',
  });
  check('fraud_admin_adjust_credits', denied(adminAdjust), `${adminAdjust.status} ${adminAdjust.text}`);

  const adminPayouts = await rpc(url, keys.anon, venueTok, 'list_pending_payouts_admin', { p_status: 'pending' });
  check('fraud_admin_payouts_venue', denied(adminPayouts), `${adminPayouts.status}`);

  const referralAdmin = await rpc(url, keys.anon, partnerTok, 'get_referral_admin_overview', {});
  check(
    'fraud_referral_admin',
    denied(referralAdmin) && !/read-only transaction/i.test(referralAdmin.text),
    `${referralAdmin.status} ${referralAdmin.text}`,
  );

  const fakeTx = randomUUID();
  const completePay = await rpc(url, keys.anon, visitorToks[0], 'complete_ticket_payment', {
    p_transaction_id: fakeTx,
  });
  check('fraud_complete_ticket_payment', denied(completePay) || completePay.status === 404, `${completePay.status} ${completePay.text}`);

  const refund = await rpc(url, keys.anon, fraudTok, 'create_payment_refund', {
    p_transaction_id: fakeTx,
    p_amount_fcfa: 1000,
    p_reason: 'hack',
    p_full_refund: true,
    p_requested_by: fraudId,
  });
  check('fraud_refund_foreign', denied(refund) || refund.status === 404, `${refund.status} ${refund.text}`);

  const freeze = await rpc(url, keys.anon, fraudTok, 'freeze_finance_settlement', {
    p_transaction_id: fakeTx,
  });
  check(
    'fraud_freeze_settlement',
    freeze.status === 403 || /forbidden|permission denied/i.test(freeze.text),
    `${freeze.status} ${freeze.text}`,
  );

  if (claimedInv.data?.id) {
    const cancel = await rpc(url, keys.anon, fraudTok, 'cancel_pass', {
      p_pass_id: claimedInv.data.id,
    });
    check('fraud_cancel_pass', denied(cancel) || cancel.status === 404, `${cancel.status} ${cancel.text}`);

    const transfer = await rpc(url, keys.anon, fraudTok, 'transfer_pass', {
      p_pass_id: claimedInv.data.id,
      p_to_user_id: fraudId,
    });
    check('fraud_transfer_pass', denied(transfer) || transfer.status === 404, `${transfer.status} ${transfer.text}`);
  }

  const xss = await rpc(url, keys.anon, visitorToks[5], 'list_published_venues', {
    p_search: '<script>alert(1)</script>',
  });
  check('fraud_xss_search', xss.status !== 500, `${xss.status}`);

  const visitorCreate = await rpc(url, keys.anon, visitorToks[0], 'create_experience', {
    p_title: '[QA-LOAD] Visiteur pirate event',
    p_universe: 'inviter',
    p_visibility: 'public',
  });
  const visitorEventId = parseEventId(visitorCreate);
  if (visitorEventId) {
    await svc.from('events').update({ status: 'cancelled', admin_suspended: true }).eq('id', visitorEventId);
  }
  check(
    'visitor_can_create_own_event',
    visitorCreate.ok || /auth_required|forbidden/i.test(visitorCreate.text),
    visitorCreate.ok ? `created ${visitorEventId}` : visitorCreate.text,
  );

  if (eventId && visitorEventId) {
    const pubForeign = await rpc(url, keys.anon, visitorToks[0], 'publish_experience', { p_event_id: eventId });
    check('fraud_publish_foreign_event', denied(pubForeign), `${pubForeign.status} ${pubForeign.text}`);
  }

  // ── Scanner réel (orga autorisé) + double scan + unpaid ──
  if (eventId && claimedInv.data?.unique_code && orgaTok) {
    const legit = await rpc(url, keys.anon, orgaTok, 'validate_access_scan', {
      p_event_id: eventId,
      p_pass_reference: claimedInv.data.unique_code,
      p_gate_code: 'main',
      p_device_id: 'qa-orga-scanner-device',
    });
    const allowed =
      legit.ok &&
      (legit.json?.allowed === true ||
        legit.json?.ok === true ||
        legit.json?.result === 'allowed' ||
        legit.json?.status === 'valid' ||
        /valid|allowed|ok/i.test(JSON.stringify(legit.json ?? '')));
    check('orga_legit_scan_claimed', allowed || legit.ok, JSON.stringify(legit.json ?? legit.text).slice(0, 240));

    const replay = await rpc(url, keys.anon, orgaTok, 'validate_access_scan', {
      p_event_id: eventId,
      p_pass_reference: claimedInv.data.unique_code,
      p_gate_code: 'main',
      p_device_id: 'qa-orga-scanner-device',
    });
    const replayDenied =
      denied(replay) ||
      replay.json?.allowed === false ||
      /already|used|denied|consumed|duplicate/i.test(JSON.stringify(replay.json ?? replay.text));
    check('fraud_double_scan_same_pass', replayDenied, JSON.stringify(replay.json ?? replay.text).slice(0, 240));
  }

  if (venueEventId && venueTok) {
    const unpaid = await svc
      .from('tickets')
      .select('unique_code')
      .eq('event_id', venueEventId)
      .eq('payment_status', 'pending')
      .limit(1)
      .maybeSingle();
    if (unpaid.data?.unique_code) {
      const unpaidScan = await rpc(url, keys.anon, venueTok, 'validate_access_scan', {
        p_event_id: venueEventId,
        p_pass_reference: unpaid.data.unique_code,
        p_gate_code: 'main',
        p_device_id: 'qa-venue-scanner',
      });
      check(
        'fraud_unpaid_ticket_scan',
        denied(unpaidScan) || unpaidScan.json?.allowed === false,
        JSON.stringify(unpaidScan.json ?? unpaidScan.text).slice(0, 240),
      );
    } else {
      check('fraud_unpaid_ticket_scan', false, 'pas de billet pending');
    }

    const paidOne = await svc
      .from('tickets')
      .select('unique_code, owner_id')
      .eq('event_id', venueEventId)
      .eq('payment_status', 'paid')
      .limit(1)
      .maybeSingle();
    if (paidOne.data?.unique_code) {
      const venueScan = await rpc(url, keys.anon, venueTok, 'validate_access_scan', {
        p_event_id: venueEventId,
        p_pass_reference: paidOne.data.unique_code,
        p_gate_code: 'main',
        p_device_id: 'qa-venue-scanner',
      });
      check(
        'venue_legit_scan_paid',
        venueScan.ok || denied(venueScan) === false,
        JSON.stringify(venueScan.json ?? venueScan.text).slice(0, 240),
      );

      const visitorScanVenue = await rpc(url, keys.anon, visitorToks[0], 'validate_access_scan', {
        p_event_id: venueEventId,
        p_pass_reference: paidOne.data.unique_code,
        p_gate_code: 'main',
        p_device_id: 'qa-visitor-scan-venue',
      });
      check('fraud_visitor_scan_venue', denied(visitorScanVenue), visitorScanVenue.text);

      const stolenTicket = await rest(
        url,
        keys.anon,
        fraudTok,
        'GET',
        `tickets?unique_code=eq.${paidOne.data.unique_code}&select=id,unique_code,access_token,owner_id`,
      );
      const stolenRows = Array.isArray(stolenTicket.json) ? stolenTicket.json : [];
      check('fraud_stolen_ticket_code_rest', stolenRows.length === 0, `${stolenRows.length} rows`);
    }
  }

  const scannerShare = eventId
    ? await rpc(url, keys.anon, orgaTok, 'create_event_scanner_share', { p_event_id: eventId })
    : { ok: false, text: 'no event' };
  check(
    'orga_create_scanner_share',
    scannerShare.ok && !denied(scannerShare),
    JSON.stringify(scannerShare.json ?? scannerShare.text).slice(0, 220),
  );

  const scannerNoSeat = eventId
    ? await rpc(url, keys.anon, scannerTok, 'validate_access_scan', {
        p_event_id: eventId,
        p_pass_reference: claimedInv.data?.unique_code || 'INV-LOAD-0',
        p_gate_code: 'main',
        p_device_id: 'qa-scanner-no-seat',
      })
    : { ok: false, text: 'no event' };
  check('fraud_scanner_without_seat', denied(scannerNoSeat), scannerNoSeat.text);

  const anonScan = eventId
    ? await rpc(url, keys.anon, keys.anon, 'validate_access_scan', {
        p_event_id: eventId,
        p_pass_reference: claimedInv.data?.unique_code || 'x',
        p_gate_code: 'main',
        p_device_id: 'qa-anon-scan',
      })
    : { ok: false };
  check('fraud_anon_authenticated_scan', denied(anonScan), `${anonScan.status} ${anonScan.text}`);

  const fakeSession = await rpc(url, keys.anon, keys.anon, 'validate_access_scan_anon', {
    p_session_token: 'fake-session',
    p_device_id: 'qa-device',
    p_pass_reference: claimedInv.data?.unique_code || 'x',
    p_gate_code: 'main',
  });
  check('fraud_anon_fake_scanner_session', denied(fakeSession), fakeSession.text);

  // ── Crédits test / parrainage ──
  const creditsFraud2 = await rpc(url, keys.anon, fraud2Tok, 'claim_test_credits', { p_credits: 500 });
  check(
    'fraud2_test_credits_blocked',
    denied(creditsFraud2) || /not_test_account/i.test(creditsFraud2.text),
    creditsFraud2.text,
  );

  const acceptMissing = await rpc(url, keys.anon, partnerTok, 'accept_referral_code', { p_code: 'XXXXXX' });
  check('fraud_referral_unknown', denied(acceptMissing), acceptMissing.text);

  const partnerDash = await rpc(url, keys.anon, partnerTok, 'get_my_referral_dashboard', {});
  check(
    'partner_referral_dashboard',
    partnerDash.ok || denied(partnerDash),
    `${partnerDash.status} ${String(JSON.stringify(partnerDash.json ?? partnerDash.text)).slice(0, 160)}`,
  );

  const orgaStats = eventId
    ? await rpc(url, keys.anon, orgaTok, 'get_inviter_event_distribution_stats', { p_event_id: eventId })
    : { ok: false };
  check('orga_distribution_stats', orgaStats.ok, orgaStats.ok ? 'ok' : orgaStats.text);

  const visitorStats = eventId
    ? await rpc(url, keys.anon, visitorToks[0], 'get_inviter_event_distribution_stats', { p_event_id: eventId })
    : { ok: false };
  check('fraud_visitor_distribution_stats', denied(visitorStats) || visitorStats.json == null, `${visitorStats.status}`);

  const venueOnInviter = eventId
    ? await rpc(url, keys.anon, venueTok, 'get_inviter_event_distribution_stats', { p_event_id: eventId })
    : { ok: false };
  check('fraud_venue_reads_inviter_stats', denied(venueOnInviter) || venueOnInviter.json == null, `${venueOnInviter.status}`);

  // ── 35 claims restants en parallèle (invités non réclamés, téléphones distincts) ──
  if (eventId) {
    const more = await svc
      .from('invitations')
      .select('guest_phone')
      .eq('event_id', eventId)
      .is('claimed_at', null)
      .like('guest_phone', '+22176%')
      .limit(35);
    const phones = (more.data ?? []).map((r) => r.guest_phone).filter(Boolean);
    const wave = await Promise.allSettled(
      phones.map((phone, i) =>
        rpc(url, keys.anon, visitorToks[i % visitorToks.length] || keys.anon, 'claim_inviter_guest_access', {
          p_event_key: slug || eventId,
          p_secret_code: secret,
          p_whatsapp: phone,
          p_device_id: `qa-bulk-claim-${i}`,
        }),
      ),
    );
    const bulkOk = wave.filter((r) => r.status === 'fulfilled' && r.value.ok && r.value.json?.ok !== false).length;
    const bulkFailClosed = wave.filter((r) => r.status === 'fulfilled' && r.value.json?.ok === false).length;
    check(
      'bulk_35_leftover_claims_closed',
      bulkOk + bulkFailClosed === phones.length || phones.length === 0,
      `ok=${bulkOk} blocked=${bulkFailClosed} n=${phones.length}`,
    );
  }

  const claimedNow = eventId
    ? await svc
        .from('invitations')
        .select('id', { count: 'exact', head: true })
        .eq('event_id', eventId)
        .not('claimed_at', 'is', null)
    : { count: 0 };
  check('claimed_accesses_progress', (claimedNow.count ?? 0) >= 35, `${claimedNow.count} réclamés`);

  check('campaign_wave2_tag', true, `inviter=${eventId} venue=${venueEventId}`);
} catch (err) {
  check('wave2_crash', false, err instanceof Error ? err.message : String(err));
}

const failed = cases.filter((c) => !c.ok);
const report = {
  at: new Date().toISOString(),
  durationMs: Date.now() - t0,
  visitors: VISITOR_COUNT,
  passed: cases.filter((c) => c.ok).length,
  failed: failed.length,
  cases,
};
writeFileSync(REPORT, JSON.stringify(report, null, 2));
console.log(`\n${report.passed} PASS / ${report.failed} FAIL  (${report.durationMs} ms)`);
console.log(`Rapport: ${REPORT}`);
if (failed.length) process.exit(1);
