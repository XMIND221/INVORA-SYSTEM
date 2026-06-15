import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const git = '"C:\\Program Files\\Git\\cmd\\git.exe"';

function run(cmd) {
  return execSync(`${git} -C "${root}" ${cmd}`, { encoding: 'utf8', maxBuffer: 30 * 1024 * 1024 }).trim();
}

const branch = run('branch --show-current');
const statusSb = run('status -sb');
const porcelain = run('status --porcelain');
const modified = run('diff HEAD --name-only');
const deleted = run('diff HEAD --diff-filter=D --name-only');
const untracked = run('ls-files --others --exclude-standard');

const lines = porcelain.split('\n').filter(Boolean);
const modifiedTracked = lines.filter((l) => l.startsWith(' M') || l.startsWith('M ') || l.startsWith('MM'));
const addedTracked = lines.filter((l) => l.startsWith('A ') || l.startsWith('AM'));
const deletedTracked = lines.filter((l) => l.startsWith(' D') || l.startsWith('D '));
const untrackedLines = lines.filter((l) => l.startsWith('??'));

const isMobile = (p) => p.replace(/\\/g, '/').startsWith('apps/mobile');

const webModified = modified.split('\n').filter(Boolean).filter((p) => !isMobile(p));
const webDeleted = deleted.split('\n').filter(Boolean).filter((p) => !isMobile(p));
const webUntracked = untracked.split('\n').filter(Boolean).filter((p) => !isMobile(p));
const mobileUntracked = untracked.split('\n').filter(Boolean).filter((p) => isMobile(p));

const md = `# LOCAL_BACKUP_REPORT — Inventaire fichiers non commités

**Généré :** ${new Date().toISOString()}  
**Branche :** \`${branch}\`  
**Commit HEAD :** \`${run('rev-parse --short HEAD')}\` — ${run('log -1 --format=%ci')}  
**Message HEAD :** ${run('log -1 --format=%s')}

> Sauvegarde d'inventaire uniquement. Aucun commit, aucune suppression, aucun rollback.

---

## Statut Git

\`\`\`
${statusSb}
\`\`\`

| Catégorie | Total | Web (hors \`apps/mobile\`) | Mobile (\`apps/mobile/**\`) |
|-----------|------:|---------------------------:|---------------------------:|
| Modifiés (tracked) | ${modified.split('\n').filter(Boolean).length} | ${webModified.length} | ${modified.split('\n').filter(Boolean).length - webModified.length} |
| Supprimés (tracked) | ${deleted.split('\n').filter(Boolean).length} | ${webDeleted.length} | 0 |
| Non suivis (untracked) | ${untracked.split('\n').filter(Boolean).length} | ${webUntracked.length} | ${mobileUntracked.length} |

---

## Périmètre actif (à partir de maintenant)

- **Web INVORA uniquement** — \`src/\`, \`supabase/\`, scripts Web, docs Web
- **Exclu de l'analyse et des corrections :** \`apps/mobile/**\` (Phase 13A Mobile Expo)
- Aucune suppression, rollback ou restauration

---

## Fichiers modifiés (tracked, \`git diff HEAD --name-only\`)

${modified.split('\n').filter(Boolean).map((f) => `- \`${f}\``).join('\n') || '_aucun_'}

### Web uniquement (${webModified.length})

${webModified.map((f) => `- \`${f}\``).join('\n') || '_aucun_'}

---

## Fichiers supprimés (tracked, non commité)

${deleted.split('\n').filter(Boolean).map((f) => `- \`${f}\``).join('\n') || '_aucun_'}

---

## Fichiers non suivis (untracked)

${untracked.split('\n').filter(Boolean).map((f) => `- \`${f}\``).join('\n') || '_aucun_'}

### Web uniquement (${webUntracked.length})

${webUntracked.map((f) => `- \`${f}\``).join('\n') || '_aucun_'}

### Mobile — exclu de l'analyse (${mobileUntracked.length})

${mobileUntracked.map((f) => `- \`${f}\``).join('\n') || '_aucun_'}

---

## Porcelain complet (\`git status --porcelain\`)

\`\`\`
${porcelain}
\`\`\`
`;

const out = resolve(root, 'docs', 'LOCAL_BACKUP_REPORT.md');
writeFileSync(out, md, 'utf8');
console.log(`OK ${out}`);
console.log(`Branch: ${branch}`);
console.log(`Modified: ${modified.split('\n').filter(Boolean).length}, Deleted: ${deleted.split('\n').filter(Boolean).length}, Untracked: ${untracked.split('\n').filter(Boolean).length}`);
