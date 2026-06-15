import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const git = '"C:\\Program Files\\Git\\cmd\\git.exe"';

function run(cmd) {
  try {
    return execSync(`${git} -C "${root}" ${cmd}`, { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  } catch (e) {
    return `ERROR: ${e.message}\n${e.stdout ?? ''}\n${e.stderr ?? ''}`;
  }
}

const focus = [
  'apps/mobile',
  'src/services/access.service.ts',
  'src/services/events.service.ts',
  'src/hooks/useWalletAccesses.ts',
  'src/hooks/useOrganizerEvents.ts',
  'src/contexts/AuthProvider.tsx',
  'src/supabase/auth.ts',
  'supabase/migrations',
  'package.json',
];

const sections = [];
sections.push('=== LAST COMMIT DATE ===');
sections.push(run('log -1 --format="%H %ci %s"'));
sections.push('=== COMMITS WITH CURSOR/MOBILE/PHASE13 KEYWORDS ===');
sections.push(run('log --all --oneline --grep=mobile -i'));
sections.push(run('log --all --oneline --grep=phase13 -i'));
sections.push(run('log --all --oneline --grep=wallet -i'));
sections.push('=== UNCOMMITTED STATS (focus paths) ===');
for (const p of focus) {
  sections.push(`--- ${p} ---`);
  sections.push(run(`diff HEAD --stat -- "${p}"`));
}
sections.push('=== UNCOMMITTED NAME-ONLY (focus) ===');
for (const p of focus) {
  sections.push(`--- ${p} ---`);
  sections.push(run(`diff HEAD --name-only -- "${p}"`));
  sections.push(run(`ls-files --others --exclude-standard -- "${p}"`));
}
sections.push('=== DIFF access.service.ts (first 120 lines context) ===');
sections.push(run('diff HEAD -- src/services/access.service.ts'));
sections.push('=== DIFF AuthProvider.tsx (stat) ===');
sections.push(run('diff HEAD --stat -- src/contexts/AuthProvider.tsx src/supabase/auth.ts'));
sections.push('=== MIGRATIONS: committed vs untracked ===');
sections.push(run('ls-files supabase/migrations'));
sections.push(run('ls-files --others --exclude-standard supabase/migrations'));

const out = sections.join('\n');
writeFileSync(resolve(root, 'docs', 'GIT_AUDIT_FOCUS.txt'), out, 'utf8');
console.log(out);
