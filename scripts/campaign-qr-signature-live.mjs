/**
 * Vérifie en live qu’un QR signé passe et qu’une fausse signature est refusée.
 * Usage: node scripts/campaign-qr-signature-live.mjs
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TITLE = '[QA-LOAD] Campagne 1000 accès';
const PASSWORD = 'InvoraLoad2026!';
const PROJECT_REF = 'njucvyxucacgiztaczkn';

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
  return { ok: res.ok, status: res.status, json, text: text.slice(0, 280) };
}

const cases = [];
function check(id, ok, detail = '') {
  cases.push({ id, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}${detail ? ` — ${detail}` : ''}`);
}

const env = loadEnv();
const url = env.VITE_SUPABASE_URL || env.EXPO_PUBLIC_SUPABASE_URL;
const keys = await managementKeys(env);
const svc = createClient(url, keys.service, { auth: { autoRefreshToken: false, persistSession: false } });

const { data: orga } = await svc.from('profiles').select('id').eq('email', 'load.orga@invora.test').maybeSingle();
if (!orga?.id) {
  console.error('Compte load.orga@invora.test introuvable — lancer d’abord la campagne QA.');
  process.exit(1);
}

const { data: ev } = await svc
  .from('events')
  .select('id')
  .eq('organizer_id', orga.id)
  .eq('title', TITLE)
  .order('created_at', { ascending: false })
  .limit(1)
  .maybeSingle();
if (!ev?.id) {
  console.error('Événement QA introuvable');
  process.exit(1);
}

const { data: pass } = await svc
  .from('universal_passes')
  .select('id, reference, signature, qr_payload, event_id')
  .eq('event_id', ev.id)
  .not('signature', 'is', null)
  .neq('signature', 'pending')
  .limit(1)
  .maybeSingle();

check('signed_pass_ready', Boolean(pass?.reference && pass?.signature && String(pass.signature).length >= 32), pass?.reference || 'none');

const loginRes = await fetch(`${url}/auth/v1/token?grant_type=password`, {
  method: 'POST',
  headers: { apikey: keys.anon, 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'load.orga@invora.test', password: PASSWORD }),
});
const session = JSON.parse(await loginRes.text());
const tok = session.access_token;
check('orga_login', Boolean(tok), loginRes.ok ? 'ok' : String(loginRes.status));

if (tok && pass) {
  const signed = pass.qr_payload?.includes('?s=')
    ? pass.qr_payload
    : `invora://pass/${pass.reference}?s=${pass.signature}`;
  const good = await rpc(url, keys.anon, tok, 'validate_access_scan', {
    p_event_id: ev.id,
    p_pass_reference: signed,
    p_gate_code: 'main',
    p_device_id: 'qa-signed-qr-device',
  });
  const goodBody = JSON.stringify(good.json ?? good.text);
  check(
    'signed_qr_accepted',
    good.ok && /valid|duplicate/i.test(goodBody) && !/invalid_qr/i.test(goodBody),
    goodBody.slice(0, 220),
  );

  const forged = await rpc(url, keys.anon, tok, 'validate_access_scan', {
    p_event_id: ev.id,
    p_pass_reference: `invora://pass/${pass.reference}?s=${'a'.repeat(64)}`,
    p_gate_code: 'main',
    p_device_id: 'qa-forged-qr-device',
  });
  const forgedBody = JSON.stringify(forged.json ?? forged.text);
  const forgedDenied =
    !forged.ok ||
    /invalid|denied|introuvable/i.test(forgedBody) ||
    forged.json?.result === 'invalid' ||
    forged.json?.status === 'denied';
  check('forged_signature_rejected', forgedDenied, forgedBody.slice(0, 220));

  const prefix = await rpc(url, keys.anon, tok, 'validate_access_scan', {
    p_event_id: ev.id,
    p_pass_reference: String(pass.reference).slice(0, 6),
    p_gate_code: 'main',
    p_device_id: 'qa-prefix-qr-device',
  });
  const prefixBody = JSON.stringify(prefix.json ?? prefix.text);
  check(
    'prefix_like_rejected',
    prefix.json?.result === 'invalid' || /introuvable|invalid/i.test(prefixBody),
    prefixBody.slice(0, 220),
  );
}

const failed = cases.filter((c) => !c.ok);
console.log(`\n${cases.filter((c) => c.ok).length} PASS / ${failed.length} FAIL`);
if (failed.length) process.exit(1);
