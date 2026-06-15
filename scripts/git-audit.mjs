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

const sections = [];
sections.push('=== BRANCH ===');
sections.push(run('branch --show-current'));
sections.push('=== STATUS ===');
sections.push(run('status -sb'));
sections.push('=== BRANCHES ===');
sections.push(run('branch -a'));
sections.push('=== LOG HEAD 80 ===');
sections.push(run('log --oneline -80'));
sections.push('=== LOG master..HEAD ===');
sections.push(run('log master..HEAD --oneline'));
sections.push('=== LOG origin/master..HEAD ===');
sections.push(run('log origin/master..HEAD --oneline 2>&1 || echo no-origin'));
sections.push('=== DIFF master...HEAD --stat ===');
sections.push(run('diff master...HEAD --stat'));
sections.push('=== DIFF master...HEAD --name-only ===');
sections.push(run('diff master...HEAD --name-only'));
sections.push('=== UNCOMMITTED NAME-ONLY ===');
sections.push(run('status --porcelain'));
sections.push('=== LOG --all --oneline -100 ===');
sections.push(run('log --all --oneline -100'));

const out = sections.join('\n');
writeFileSync(resolve(root, 'docs', 'GIT_AUDIT_RAW.txt'), out, 'utf8');
console.log(out.slice(0, 8000));
if (out.length > 8000) console.log(`\n... (${out.length} chars total, see docs/GIT_AUDIT_RAW.txt)`);
