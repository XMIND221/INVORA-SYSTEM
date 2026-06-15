/**
 * Génère docs/RPC_CATALOG.md, docs/RPC_RISK_MATRIX.md depuis catalog.json
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const catalog = JSON.parse(readFileSync(join(root, 'docs/.rpc-audit/catalog.json'), 'utf8'));

const tierLabel = { A: 'A — Critique', B: 'B — Interne', C: 'C — Legacy', D: 'D — Morte' };

function yn(v) {
  return v ? '✅' : '—';
}

// ── RPC_CATALOG.md ──
let catalogMd = `# RPC CATALOG — Phase 1B

> Généré automatiquement par \`scripts/audit-rpc-phase1b.mjs\` + \`scripts/generate-rpc-docs.mjs\`  
> **${catalog.length} RPC** inventoriées · audit multi-couche (TS · SQL · Edge · triggers)

## Légende

| Colonne | Signification |
|---------|---------------|
| Migration | Numéro court migration source (dernière version) |
| Cloud | Déployée Supabase (toutes les RPC migrations) |
| Mobile / Web / Edge | Appel client confirmé par grep |
| SQL | Appelée par autre fonction SQL ou trigger |
| Trigger | Référencée dans un \`EXECUTE FUNCTION\` trigger |
| Utilisée | Au moins une référence client ou SQL |
| Cand. suppr. | Tier D — candidate suppression (preuve totale requise) |
| Tier | A=critique · B=interne · C=legacy · D=morte |

---

## Synthèse par tier

| Tier | Count | Action |
|------|------:|--------|
| A — Critique produit | ${catalog.filter((r) => r.tier === 'A').length} | Interdiction suppression |
| B — Indirecte (SQL/trigger/ledger) | ${catalog.filter((r) => r.tier === 'B').length} | Conserver |
| C — Legacy / remplacée | ${catalog.filter((r) => r.tier === 'C').length} | Déprécier, migrer |
| D — Morte | ${catalog.filter((r) => r.tier === 'D').length} | Suppression si preuve totale |

---

## Catalogue complet

| RPC | Migration | Date | Cloud | Mobile | Web | Edge | SQL | Trigger | Utilisée | Cand. suppr. | Tier |
|-----|-----------|------|:-----:|:------:|:---:|:----:|:---:|:-------:|:--------:|:------------:|:----:|
`;

for (const r of catalog) {
  catalogMd += `| \`${r.name}\` | ${r.migration} | ${r.date} | ✅ | ${yn(r.mobile)} | ${yn(r.web)} | ${yn(r.edge)} | ${yn(r.sqlInternal)} | ${yn(r.trigger)} | ${yn(r.used)} | ${r.candidateDelete ? '⚠️' : '—'} | ${r.tier} |\n`;
}

catalogMd += `
---

## Audits spéciaux Phase 1B

### \`validate_access_scan_temp\`

| Critère | Résultat |
|---------|----------|
| Client Mobile | — |
| Client Web | — |
| Edge Function | — |
| SQL interne | — |
| Trigger | — |
| Remplaçante | \`validate_access_scan_anon\` (mobile \`scanner-temp-session.service.ts\`) |
| **Verdict** | **Tier D — suppression autorisée** (migration 035) |

### \`upsert_event_design_identity\`

| Critère | Résultat |
|---------|----------|
| Client Web | ✅ \`src/services/design.service.ts\` |
| Client Mobile | — (creative engine 033) |
| SQL interne | — |
| **Verdict** | **Tier C — conserver, déprécier** · migrer Web vers \`get_creative_studio\` / 033 |

---

## RPC Tier D — file d'attente suppression

| RPC | Migration | Risque | Action Phase 1B |
|-----|-----------|--------|-----------------|
`;

const tierD = catalog.filter((r) => r.tier === 'D');
for (const r of tierD) {
  const action = r.name === 'validate_access_scan_temp' ? '✅ DROP migration 035' : '⏳ Vérification cloud requise';
  catalogMd += `| \`${r.name}\` | ${r.migration} | Faible | ${action} |\n`;
}

writeFileSync(join(root, 'docs/RPC_CATALOG.md'), catalogMd);

// ── RPC_RISK_MATRIX.md ──
const riskMatrix = [];

function addRisk(rpc, risk, reason, action) {
  riskMatrix.push({ rpc, risk, reason, action });
}

for (const r of tierD) {
  if (r.name === 'validate_access_scan_temp') {
    addRisk(r.name, 'Faible', '0 référence client/SQL/trigger ; remplacée par validate_access_scan_anon', 'DROP migration 035');
  } else if (r.name === 'sync_scanner_offline_queue') {
    addRisk(r.name, 'Moyen', 'Remplacée par sync_scanner_offline_batch mais GRANT encore actif', 'Vérifier logs cloud 30j');
  } else if (r.name === 'get_public_ticketing') {
    addRisk(r.name, 'Moyen', 'Remplacée par list_public_ticket_types ; types générés encore', 'Déprécier après audit vendre');
  } else if (r.name === 'expire_scanner_temp_sessions') {
    addRisk(r.name, 'Moyen', 'Prévue pour cron pg_cron ; pas encore planifiée en migration', 'Conserver jusqu\'à cron actif');
  } else if (r.name === 'get_wallet_smart_summary') {
    addRisk(r.name, 'Moyen', '0 client actuel ; prévue Phase 26 wallet premium', 'Conserver — branchement mobile à venir');
  } else if (r.name === 'pass_zone_to_gate') {
    addRisk(r.name, 'Faible', 'Utilitaire inverse de gate_to_pass_zone (utilisé en SQL)', 'Conserver ou fusionner avec gate_to_pass_zone');
  } else if (r.name === 'record_notification_delivery_event') {
    addRisk(r.name, 'Élevé', 'Prévue webhooks notification ; 0 client aujourd\'hui', 'Conserver — intégration webhook future');
  }
}

for (const r of catalog.filter((x) => x.tier === 'C')) {
  addRisk(r.name, 'Moyen', 'Legacy — encore appelée client ou doublon', 'Déprécier, migrer creative/inviter');
}

const TIER_A_SAMPLE = new Set([
  'create_experience', 'validate_pass', 'validate_access_scan', 'get_user_permissions',
  'create_partner_withdrawal_request', 'process_payment_webhook', 'initiate_vendre_checkout',
]);
for (const name of TIER_A_SAMPLE) {
  addRisk(name, 'Critique', 'RPC produit core — suppression interdite', 'Conserver');
}

let riskMd = `# RPC RISK MATRIX — Phase 1B

Matrice de risque pour toute suppression ou dépréciation RPC.

## Échelle

| Niveau | Signification |
|--------|---------------|
| **Faible** | 0 dépendance confirmée · DROP safe après migration dédiée |
| **Moyen** | Legacy ou remplacement partiel · migration client requise avant DROP |
| **Élevé** | Infrastructure future (cron, webhook) · ne pas supprimer |
| **Critique** | Produit core · interdiction suppression |

---

## Suppressions potentielles

| RPC | Risque | Raison | Action recommandée |
|-----|--------|--------|-------------------|
`;

const order = { Faible: 0, Moyen: 1, Élevé: 2, Critique: 3 };
riskMatrix.sort((a, b) => order[a.risk] - order[b.risk]);
for (const r of riskMatrix) {
  riskMd += `| \`${r.rpc}\` | ${r.risk} | ${r.reason} | ${r.action} |\n`;
}

riskMd += `
---

## Tier A — RPC critiques (extrait)

Ces RPC sont **interdites de suppression** :

`;

for (const name of [...TIER_A_SAMPLE].sort()) {
  riskMd += `- \`${name}\`\n`;
}

riskMd += `
---

## Règle absolue

> Interdiction de supprimer une RPC uniquement parce qu'elle n'est pas appelée depuis React.  
> Preuve d'inutilisation = 0 client + 0 SQL + 0 trigger + 0 Edge + 0 cron + 0 migration future documentée.
`;

writeFileSync(join(root, 'docs/RPC_RISK_MATRIX.md'), riskMd);
console.log('Generated docs/RPC_CATALOG.md and docs/RPC_RISK_MATRIX.md');
