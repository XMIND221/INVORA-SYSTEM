/**
 * Campagne LIVE — 38 comptes QA, 1000+ accès, rôles + fraudeurs.
 * API Supabase uniquement (même chemin que l’app). Pas de WhatsApp/SMS, pas de PayTech prod.
 *
 * Usage: node scripts/campaign-live-users-fraud.mjs
 */
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPORT = resolve(root, 'scripts/_campaign-live-report.json');
const TITLE = '[QA-LOAD] Campagne 1000 accès';
const PASSWORD = 'InvoraLoad2026!';
const VISITOR_COUNT = 35;
const ACCESS_COUNT = 1000;
const PROJECT_REF = 'njucvyxucacgiztaczkn';

const cases = [];
function check(id, ok, detail = '') {
  cases.push({ id, ok: !!ok, detail: String(detail ?? '').slice(0, 400) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}${detail ? ` — ${detail}` : ''}`);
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
  return { ok: res.ok, status: res.status, json, text: text.slice(0, 300) };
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
  return { ok: res.ok, status: res.status, json, text: text.slice(0, 300) };
}

function parseEventId(created) {
  if (typeof created.json === 'string' && created.json.length > 10) return created.json.replace(/"/g, '');
  if (created.json && typeof created.json === 'object') {
    return created.json.id ?? created.json.eventId ?? created.json.event_id ?? null;
  }
  return null;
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
};

try {
  const orgaId = await ensureUser(svc, admin, accounts.orga.email, accounts.orga.role, accounts.orga.name);
  await ensureUser(svc, admin, accounts.venue.email, accounts.venue.role, accounts.venue.name);
  await ensureUser(svc, admin, accounts.scanner.email, accounts.scanner.role, accounts.scanner.name);
  await ensureUser(svc, admin, accounts.fraud.email, accounts.fraud.role, accounts.fraud.name);
  const visitorIds = [];
  for (const v of visitors) {
    visitorIds.push(await ensureUser(svc, admin, v.email, 'participant', v.name));
  }
  check('users_created', visitorIds.length === VISITOR_COUNT, `${VISITOR_COUNT + 4} comptes QA`);

  await svc.from('profiles').update({ is_test_account: true }).eq('id', orgaId);

  await svc.from('credit_wallets').upsert(
    { user_id: orgaId, balance: 2500, updated_at: new Date().toISOString() },
    { onConflict: 'user_id' },
  );
  await svc.from('credit_transactions').insert({
    user_id: orgaId,
    tx_type: 'adjustment',
    credits: 2500,
    balance_after: 2500,
    reference_type: 'qa_campaign',
    metadata: { source: 'campaign-live-users-fraud' },
  });

  const loginEmails = [
    accounts.orga.email,
    accounts.venue.email,
    accounts.scanner.email,
    accounts.fraud.email,
    ...visitors.map((v) => v.email),
  ];
  const logins = await loginAll(url, keys.anon, loginEmails);
  const loginOk = logins.filter((r) => r.status === 'fulfilled').length;
  check('concurrent_logins_35plus', loginOk >= 38, `${loginOk}/${logins.length} sessions`);
  const failedLogins = logins
    .map((r, i) => (r.status === 'rejected' ? `${i}:${r.reason?.message ?? r.reason}` : null))
    .filter(Boolean);
  if (failedLogins.length) check('login_errors', false, failedLogins.slice(0, 3).join(' | '));

  const orgaTok = logins[0].status === 'fulfilled' ? logins[0].value.access_token : null;
  const venueTok = logins[1].status === 'fulfilled' ? logins[1].value.access_token : null;
  const scannerTok = logins[2].status === 'fulfilled' ? logins[2].value.access_token : null;
  const fraudTok = logins[3].status === 'fulfilled' ? logins[3].value.access_token : null;
  const visitorToks = logins.slice(4).map((r) => (r.status === 'fulfilled' ? r.value.access_token : null));

  let eventId = null;
  const existing = await svc
    .from('events')
    .select('id, slug, claim_secret_code')
    .eq('organizer_id', orgaId)
    .eq('title', TITLE)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  eventId = existing.data?.id ?? null;

  if (!eventId && orgaTok) {
    const created = await rpc(url, keys.anon, orgaTok, 'create_experience', {
      p_title: TITLE,
      p_universe: 'inviter',
      p_visibility: 'private',
      p_description: 'Campagne QA load — ne pas scanner en prod réelle',
      p_location: 'Dakar QA',
      p_starts_at: new Date(Date.now() + 86400000).toISOString(),
      p_ends_at: new Date(Date.now() + 2 * 86400000).toISOString(),
      p_capacity: ACCESS_COUNT,
      p_creative_category: 'entreprise',
    });
    eventId = parseEventId(created);
    if (!eventId) {
      const again = await svc
        .from('events')
        .select('id')
        .eq('organizer_id', orgaId)
        .eq('title', TITLE)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      eventId = again.data?.id ?? null;
      check('orga_create_event', !!eventId, eventId ? String(eventId) : created.text);
    } else {
      check('orga_create_event', true, String(eventId));
    }
  } else {
    check('orga_create_event', !!eventId, eventId ? `reuse ${eventId}` : 'missing');
  }

  let secret = 'QALOAD';
  let slug = '';
  if (eventId) {
    const evBefore = await svc.from('events').select('status, slug, claim_secret_code').eq('id', eventId).maybeSingle();
    if (evBefore.data?.status === 'draft' || evBefore.data?.status === 'scheduled') {
      const pub = orgaTok
        ? await rpc(url, keys.anon, orgaTok, 'publish_experience', { p_event_id: eventId })
        : { ok: true, text: 'skip' };
      check('orga_publish', pub.ok || /already|published/i.test(pub.text), pub.text);
    } else {
      check('orga_publish', true, `déjà ${evBefore.data?.status ?? 'unknown'}`);
    }
    await svc
      .from('events')
      .update({
        claim_secret_code: secret,
        visibility: 'private',
        admin_suspended: false,
      })
      .eq('id', eventId);

    const ev = await svc.from('events').select('slug, claim_secret_code').eq('id', eventId).maybeSingle();
    slug = ev.data?.slug ?? '';
    secret = ev.data?.claim_secret_code || secret;

    const counted = await svc
      .from('invitations')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', eventId);
    let issued = counted.count ?? 0;
    if (issued < ACCESS_COUNT) {
      const need = ACCESS_COUNT - issued;
      const batch = 80;
      for (let offset = 0; offset < need; offset += batch) {
        const size = Math.min(batch, need - offset);
        const rows = [];
        for (let i = 0; i < size; i += 1) {
          const idx = issued + offset + i;
          const id = randomUUID();
          const token = randomBytes(16).toString('hex');
          const unique = `INV-LOAD-${idx}-${randomBytes(3).toString('hex')}`.toUpperCase();
          const phone = `+22176${String(200000 + idx).slice(-6)}`;
          const first = idx < VISITOR_COUNT ? 'Visiteur' : 'Invite';
          const last = idx < VISITOR_COUNT ? `QA${String(idx + 1).padStart(2, '0')}` : String(idx);
          rows.push({
            id,
            event_id: eventId,
            guest_first_name: first,
            guest_last_name: last,
            guest_name: `${first} ${last}`,
            guest_phone: idx < VISITOR_COUNT ? visitors[idx].phone : phone,
            guest_email: visitors[idx]?.email ?? null,
            unique_code: unique,
            token,
            qr_payload: Buffer.from(
              JSON.stringify({ v: 1, type: 'invitation', eventId, referenceId: id, token }),
            ).toString('base64'),
            access_type_code: 'standard',
            status: 'created',
          });
        }
        const ins = await svc.from('invitations').insert(rows);
        if (ins.error) throw new Error(`insert invitations: ${ins.error.message}`);
      }
    }

    const after = await svc
      .from('invitations')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', eventId);
    issued = after.count ?? 0;
    check('accesses_1000plus', issued >= ACCESS_COUNT, `${issued} invitations`);

    await svc
      .from('invitations')
      .update({ status: 'distributed', distributed_at: new Date().toISOString() })
      .eq('event_id', eventId)
      .eq('status', 'created');
    const dist = await svc
      .from('invitations')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', eventId)
      .not('distributed_at', 'is', null);
    check('distributed_1000plus', (dist.count ?? 0) >= ACCESS_COUNT, `${dist.count} distribuées`);
  }

  const claimWave = await Promise.allSettled(
    visitors.map((v, i) =>
      rpc(url, keys.anon, visitorToks[i], 'claim_inviter_guest_access', {
        p_event_key: slug || eventId,
        p_secret_code: secret,
        p_whatsapp: v.phone,
        p_device_id: `qa-device-${String(i + 1).padStart(2, '0')}-loadtest`,
      }),
    ),
  );
  const claimOk = claimWave.filter(
    (r) => r.status === 'fulfilled' && r.value.ok && r.value.json?.ok !== false,
  ).length;
  check('visitors_claim_concurrent', claimOk >= 1, `${claimOk}/${VISITOR_COUNT} claims`);
  if (claimOk === 0 && claimWave[0]?.status === 'fulfilled') {
    check('claim_all_failed', false, JSON.stringify(claimWave[0].value.json ?? claimWave[0].value.text));
  }

  const replay = await rpc(url, keys.anon, fraudTok, 'claim_inviter_guest_access', {
    p_event_key: slug || eventId,
    p_secret_code: secret,
    p_whatsapp: visitors[0].phone,
    p_device_id: 'qa-device-OTHER-fraud',
  });
  const replayBlocked =
    replay.json?.ok === false &&
    ['already_claimed_other_device', 'already_claimed', 'phone_not_found'].includes(String(replay.json?.reason ?? ''));
  check('fraud_double_claim_device', replayBlocked, JSON.stringify(replay.json));

  const wrongSecret = await rpc(url, keys.anon, visitorToks[1], 'claim_inviter_guest_access', {
    p_event_key: slug || eventId,
    p_secret_code: '0000',
    p_whatsapp: visitors[1].phone,
    p_device_id: 'qa-device-02-loadtest',
  });
  check('fraud_wrong_secret', wrongSecret.json?.ok === false, JSON.stringify(wrongSecret.json));

  const enumSecret = await Promise.all(
    ['1234', '0000', 'admin', 'test'].map((code) =>
      rpc(url, keys.anon, fraudTok, 'claim_inviter_guest_access', {
        p_event_key: eventId,
        p_secret_code: code,
        p_whatsapp: '+221770000001',
        p_device_id: 'qa-fraud-enum-device1',
      }),
    ),
  );
  check(
    'fraud_secret_enum',
    enumSecret.every((r) => r.json?.ok === false),
    enumSecret.map((r) => r.json?.reason).join(','),
  );

  const idor = await rest(
    url,
    keys.anon,
    visitorToks[0],
    'GET',
    `invitations?event_id=eq.${eventId}&select=guest_phone,token,unique_code`,
  );
  const leakedRows = Array.isArray(idor.json) ? idor.json : [];
  const leakedOthers = leakedRows.filter((row) => row.guest_phone && row.guest_phone !== visitors[0].phone);
  check('fraud_idor_guest_list', leakedOthers.length === 0, `${leakedOthers.length} autres invités visibles`);

  const fakeQr = await rpc(url, keys.anon, scannerTok, 'validate_access_scan', {
    p_event_id: eventId,
    p_pass_reference: 'FAKE-QR-NOT-A-PASS',
    p_gate_code: 'main',
    p_device_id: 'qa-scanner-device',
  });
  check(
    'fraud_fake_qr',
    !fakeQr.ok || fakeQr.json?.allowed === false || fakeQr.json?.ok === false || fakeQr.json?.result === 'denied',
    JSON.stringify(fakeQr.json).slice(0, 180),
  );

  const visitorScan = await rpc(url, keys.anon, visitorToks[0], 'validate_access_scan', {
    p_event_id: eventId,
    p_pass_reference: 'INV-LOAD-0',
    p_gate_code: 'main',
    p_device_id: 'qa-visitor-not-scanner',
  });
  check('fraud_visitor_scan', !visitorScan.ok || visitorScan.json?.allowed === false, visitorScan.text);

  const adminAsVisitor = await rpc(url, keys.anon, visitorToks[0], 'get_platform_admin_dashboard', {});
  check('fraud_visitor_admin_rpc', !adminAsVisitor.ok, `${adminAsVisitor.status}`);

  const adminAsOrga = await rpc(url, keys.anon, orgaTok, 'get_platform_admin_dashboard', {});
  check('orga_not_platform_admin', !adminAsOrga.ok, `${adminAsOrga.status}`);

  const explorer = await rpc(url, keys.anon, visitorToks[0], 'list_published_venues', {});
  check('visitor_explorer', explorer.ok, explorer.ok ? 'ok' : explorer.text);

  const venueExplorer = await rpc(url, keys.anon, venueTok, 'list_published_venues', {});
  check('venue_explorer', venueExplorer.ok, venueExplorer.ok ? 'ok' : venueExplorer.text);

  const explorerBlob = JSON.stringify(explorer.json ?? '');
  check('inviter_not_on_explorer', !explorerBlob.includes(String(eventId)), 'événement privé hors vitrine');

  const sqlSearch = await rpc(url, keys.anon, visitorToks[2], 'list_published_venues', {
    p_search: `'; drop table events;--`,
  });
  check('fraud_sqli_search', sqlSearch.status !== 500, `${sqlSearch.status}`);

  const wallet = await Promise.allSettled(
    visitorToks.filter(Boolean).map((tok) => rest(url, keys.anon, tok, 'GET', 'credit_wallets?select=balance')),
  );
  check(
    'visitors_wallet_parallel',
    wallet.filter((r) => r.status === 'fulfilled' && r.value.ok).length >= 20,
    `${wallet.filter((r) => r.status === 'fulfilled' && r.value.ok).length} wallets`,
  );

  const otherProfile = await rest(
    url,
    keys.anon,
    visitorToks[0],
    'GET',
    `profiles?id=eq.${orgaId}&select=email,phone,full_name`,
  );
  const otherRows = Array.isArray(otherProfile.json) ? otherProfile.json : [];
  const emailLeak = otherRows.some((r) => r.email && r.email !== visitors[0].email);
  check('fraud_profile_idor', !emailLeak, `${otherRows.length} profils`);

  const creditClaimFraud = await rpc(url, keys.anon, fraudTok, 'claim_test_credits', { p_credits: 500 });
  check(
    'fraud_test_credits_non_qa_flag',
    !creditClaimFraud.ok || creditClaimFraud.json?.ok === false,
    creditClaimFraud.text,
  );

  const referralSelf = await rpc(url, keys.anon, orgaTok, 'accept_referral_code', { p_code: 'SELF' });
  check('fraud_referral_self_or_missing', !referralSelf.ok || referralSelf.json?.ok === false, referralSelf.text);

  const anonExplorer = await rpc(url, keys.anon, keys.anon, 'list_published_venues', {});
  check('guest_explorer_anon', anonExplorer.ok, `${anonExplorer.status}`);

  check('campaign_tag', true, `event=${eventId} ${createHash('sha256').update(String(eventId)).digest('hex').slice(0, 8)}`);
} catch (err) {
  check('campaign_crash', false, err instanceof Error ? err.message : String(err));
}

const failed = cases.filter((c) => !c.ok);
const report = {
  at: new Date().toISOString(),
  durationMs: Date.now() - t0,
  visitors: VISITOR_COUNT,
  accessesTarget: ACCESS_COUNT,
  passed: cases.filter((c) => c.ok).length,
  failed: failed.length,
  cases,
};
writeFileSync(REPORT, JSON.stringify(report, null, 2));
console.log(`\n${report.passed} PASS / ${report.failed} FAIL  (${report.durationMs} ms)`);
console.log(`Rapport: ${REPORT}`);
if (failed.length) process.exit(1);
