/**
 * Génère SCREEN_FLOW.md et SCREEN_ARCHITECTURE_AUDIT.md depuis routes-catalog + manifest
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ROUTE_CATALOG,
  ORDERED_USER_FLOW,
  uniqueCaptureRoutes,
} from './routes-catalog.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '../..');
const DOCS = join(ROOT, 'docs/ux-audit');

const JOURNEYS = [
  'AUTH',
  'DASHBOARD',
  'EXPERIENCES',
  'CREATION',
  'INVITER',
  'VENDRE',
  'DIFFUSION',
  'SCANNER',
  'WALLET',
  'PARAMETRES',
];

function byId(id) {
  return ROUTE_CATALOG.find((r) => r.id === id);
}

function buildFlowChain() {
  const lines = ['## Parcours principal (ordonné)', '', '```'];
  for (let i = 0; i < ORDERED_USER_FLOW.length; i++) {
    const f = ORDERED_USER_FLOW[i];
    const r = byId(f.id);
    lines.push(f.name);
    if (r) lines.push(`  route: ${r.path}`);
    if (i < ORDERED_USER_FLOW.length - 1) lines.push('↓');
  }
  lines.push('```', '');
  return lines.join('\n');
}

function buildScreenFlow(manifest) {
  const manifestByPath = new Map((manifest?.routes ?? []).map((m) => [m.path, m]));
  const unique = uniqueCaptureRoutes();
  const lines = [
    '# SCREEN_FLOW — Cartographie INVORA',
    '',
    `Généré : ${new Date().toISOString().slice(0, 10)}`,
    '',
    buildFlowChain(),
    '---',
    '',
  ];

  for (const journey of JOURNEYS) {
    const items = ROUTE_CATALOG.filter((r) => r.journey === journey);
    if (!items.length) continue;
    lines.push(`## ${journey}`, '');

    for (const r of items) {
      const m = manifestByPath.get(r.path);
      const shot = m?.screenshot ?? `screenshots/${r.path.replace(/^\//, '').replace(/\//g, '__') || 'root'}.png`;
      const idx = ROUTE_CATALOG.indexOf(r);
      const prev = idx > 0 ? ROUTE_CATALOG[idx - 1] : null;
      const next = idx < ROUTE_CATALOG.length - 1 ? ROUTE_CATALOG[idx + 1] : null;

      lines.push(`### ${r.name}`, '');
      lines.push(`| Champ | Valeur |`);
      lines.push(`|-------|--------|`);
      lines.push(`| Route | \`${r.path}\` |`);
      lines.push(`| Type | ${r.kind} |`);
      lines.push(`| Composant | ${r.component ?? '—'} |`);
      lines.push(`| Parcours | ${r.journey} |`);
      lines.push(`| Écran précédent | ${prev ? `${prev.name} (\`${prev.path}\`)` : '—'} |`);
      lines.push(`| Écran suivant | ${next ? `${next.name} (\`${next.path}\`)` : '—'} |`);
      if (r.notes) lines.push(`| Notes | ${r.notes} |`);
      lines.push('');
      lines.push(`![${r.name}](./${shot})`, '');
    }
  }

  return lines.join('\n');
}

function analyze(manifest) {
  const pages = ROUTE_CATALOG.filter((r) => r.kind === 'page');
  const redirects = ROUTE_CATALOG.filter((r) => r.kind === 'redirect');
  const paths = new Set(pages.map((p) => p.path));
  const dupPaths = ROUTE_CATALOG.filter(
    (r, i, arr) => arr.findIndex((x) => x.path === r.path) !== i,
  );

  const legacyRedirects = redirects.filter((r) =>
    /legacy|redirect|Redirect|alias|parcours|rayonner|partenaires|wallet|scanner-global|hub-redirect|analytics-redirect|medias-redirect|design-diversity|u-/.test(
      r.id,
    ),
  );

  const orphans = pages.filter((p) => {
    const inFlow = ORDERED_USER_FLOW.some((f) => f.id === p.id);
    const isPublic = p.path.startsWith('/invite') || p.path.startsWith('/billetterie') || p.path.startsWith('/ticket');
    const isPartner = p.path.includes('/partenaires/');
    return !inFlow && !isPublic && !isPartner && p.journey !== 'PARAMETRES' && p.id !== 'not-found' && p.id !== 'analytics' && p.id !== 'design';
  });

  const unreachable = (manifest?.routes ?? [])
    .filter((m) => m.status === 'error')
    .map((m) => m.path);

  return { pages, redirects, paths, dupPaths, legacyRedirects, orphans, unreachable };
}

function buildAudit(manifest) {
  const { pages, redirects, dupPaths, legacyRedirects, orphans, unreachable } = analyze(manifest);
  const manifestRoutes = manifest?.routes ?? [];
  const captured = manifestRoutes.filter((m) => m.screenshot);

  const lines = [
    '# SCREEN_ARCHITECTURE_AUDIT',
    '',
    `Date : ${new Date().toISOString()}`,
    '',
    '## Synthèse',
    '',
    `| Métrique | Valeur |`,
    `|----------|--------|`,
    `| Routes catalogue | ${ROUTE_CATALOG.length} |`,
    `| Pages réelles | ${pages.length} |`,
    `| Redirects | ${redirects.length} |`,
    `| Captures réussies | ${captured.length} |`,
    '',
    '## Parcours utilisateur (captures ordonnées)',
    '',
  ];

  for (const f of ORDERED_USER_FLOW) {
    const r = byId(f.id);
    const m = manifestRoutes.find((x) => x.id === f.id || x.path === r?.path);
    const shot = m?.screenshot;
    lines.push(`### ${f.step}. ${f.name}`, '');
    if (r) lines.push(`- Route : \`${r.path}\``);
    if (shot) lines.push(`![${f.name}](./${shot})`, '');
    else lines.push('*Capture : même route studio (étapes 2-3) ou non capturée*', '');
  }

  lines.push('', '## Galerie complète (ordre catalogue)', '');
  for (const m of manifestRoutes.sort((a, b) => a.path.localeCompare(b.path))) {
    if (!m.screenshot) continue;
    lines.push(`#### ${m.name} — \`${m.path}\``, '');
    if (m.finalUrl && m.finalUrl !== `${manifest?.baseUrl ?? ''}${m.path}`) {
      lines.push(`> Redirigé vers : \`${m.finalUrl}\``, '');
    }
    lines.push(`![${m.name}](./${m.screenshot})`, '');
  }

  lines.push('', '## Anomalies', '', '### Routes mortes / redirects legacy', '');
  for (const r of legacyRedirects) {
    lines.push(`- **${r.name}** \`${r.path}\` → \`${r.component}\``);
  }

  lines.push('', '### Doublons de route', '');
  for (const r of dupPaths) {
    lines.push(`- \`${r.path}\` (${r.id})`);
  }

  lines.push('', '### Écrans peu reliés au parcours principal', '');
  for (const r of orphans) {
    lines.push(`- **${r.name}** \`${r.path}\` — ${r.journey}`);
  }

  lines.push('', '### Hubs inutiles (redirect only)', '');
  lines.push(
    '- `/evenements/:id/inviter` → guests (hub INVITER supprimé Phase 12D)',
    '- `/evenements/:id/vendre` → billets (hub VENDRE supprimé)',
    '- `/scanner` global → première expérience scanner',
    '- `/partenaires` → `/collaborations`',
    '- `/parcours` → `/accueil`',
    '',
  );

  if (unreachable.length) {
    lines.push('### Captures en échec', '');
    for (const p of unreachable) lines.push(`- \`${p}\``);
  }

  lines.push(
    '',
    '### Routes non atteignables sans données',
    '',
    'Les routes `:eventId`, `:token`, `:attemptId` utilisent des IDs placeholder — état vide, 404 ou garde auth selon session.',
    'Re-capturer avec compte test + vraie expérience pour fidélité produit.',
    '',
  );

  return lines.join('\n');
}

async function main() {
  await mkdir(DOCS, { recursive: true });
  await mkdir(join(DOCS, 'screenshots'), { recursive: true });

  let manifest = null;
  try {
    manifest = JSON.parse(await readFile(join(DOCS, 'capture-manifest.json'), 'utf8'));
  } catch {
    manifest = { routes: [] };
    console.warn('Pas de capture-manifest.json — docs sans captures réelles');
  }

  await writeFile(join(DOCS, 'SCREEN_FLOW.md'), buildScreenFlow(manifest));
  await writeFile(join(DOCS, 'SCREEN_ARCHITECTURE_AUDIT.md'), buildAudit(manifest));
  console.log('docs/ux-audit/SCREEN_FLOW.md');
  console.log('docs/ux-audit/SCREEN_ARCHITECTURE_AUDIT.md');
}

main();
