/**
 * Wrap StyleSheet.create that uses theme tokens so light/dark palettes apply at read time.
 * Also injects useTheme() in PascalCase components so mounted screens re-render on toggle.
 *
 * Usage: node scripts/wrap-themed-styles.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SKIP = new Set([
  path.join(root, 'src', 'mobile-design', 'themed-styles.ts'),
  path.join(root, 'src', 'mobile-design', 'colors.ts'),
]);

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'scripts') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.(tsx|ts)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) acc.push(full);
  }
  return acc;
}

function matchingParen(src, openIdx) {
  let depth = 0;
  let i = openIdx;
  let quote = null;
  let escape = false;
  let lineComment = false;
  let blockComment = false;
  while (i < src.length) {
    const ch = src[i];
    const next = src[i + 1];
    if (lineComment) {
      if (ch === '\n') lineComment = false;
      i += 1;
      continue;
    }
    if (blockComment) {
      if (ch === '*' && next === '/') {
        blockComment = false;
        i += 2;
        continue;
      }
      i += 1;
      continue;
    }
    if (quote) {
      if (escape) {
        escape = false;
      } else if (ch === '\\') {
        escape = true;
      } else if (ch === quote) {
        quote = null;
      }
      i += 1;
      continue;
    }
    if (ch === '/' && next === '/') {
      lineComment = true;
      i += 2;
      continue;
    }
    if (ch === '/' && next === '*') {
      blockComment = true;
      i += 2;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      i += 1;
      continue;
    }
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth === 0) return i;
    }
    i += 1;
  }
  return -1;
}

function wrapStyleSheets(src) {
  const needle = 'StyleSheet.create(';
  let out = '';
  let cursor = 0;
  let wrapped = 0;
  while (cursor < src.length) {
    const idx = src.indexOf(needle, cursor);
    if (idx === -1) {
      out += src.slice(cursor);
      break;
    }
    const open = idx + needle.length - 1;
    const close = matchingParen(src, open);
    if (close === -1) {
      out += src.slice(cursor);
      break;
    }
    const inner = src.slice(open + 1, close);
    const usesTokens =
      /\bcolors\./.test(inner) ||
      /\bgradients\./.test(inner) ||
      /\bsurfaces\./.test(inner) ||
      /\bshadows\./.test(inner) ||
      /\belevation\./.test(inner) ||
      /\btypography\./.test(inner) ||
      /\btypeScale\./.test(inner);
    out += src.slice(cursor, idx);
    if (!usesTokens || inner.trimStart().startsWith('()')) {
      out += src.slice(idx, close + 1);
    } else {
      out += `createThemedStyles(() => (${inner}))`;
      wrapped += 1;
    }
    cursor = close + 1;
  }
  return { src: out, wrapped };
}

function addCreateThemedStylesImport(src) {
  if (!src.includes('createThemedStyles(') || /\bcreateThemedStyles\b/.test(src.split('createThemedStyles(')[0] + 'createThemedStyles')) {
    // already imported if the identifier appears in an import
  }
  if (/import\s+\{[^}]*\bcreateThemedStyles\b/.test(src)) return src;

  const themeImport = src.match(/import\s+\{([^}]+)\}\s+from\s+'@\/constants\/theme';/);
  if (themeImport) {
    const names = themeImport[1];
    if (!/\bcreateThemedStyles\b/.test(names)) {
      const next = names.trim().endsWith(',')
        ? `${names}\n  createThemedStyles,`
        : `${names.replace(/\s+$/, '')},\n  createThemedStyles,\n`;
      return src.replace(themeImport[0], `import {${next}} from '@/constants/theme';`);
    }
    return src;
  }

  const designImport = src.match(/import\s+\{([^}]+)\}\s+from\s+'@\/src\/mobile-design';/);
  if (designImport && !/\bcreateThemedStyles\b/.test(designImport[1])) {
    const names = designImport[1];
    const next = `${names.replace(/\s+$/, '')},\n  createThemedStyles,\n`;
    return src.replace(designImport[0], `import {${next}} from '@/src/mobile-design';`);
  }

  const rnImport = src.match(/import\s+\{([^}]+)\}\s+from\s+'react-native';/);
  if (rnImport) {
    return src.replace(
      rnImport[0],
      `${rnImport[0]}\nimport { createThemedStyles } from '@/constants/theme';`,
    );
  }

  return `import { createThemedStyles } from '@/constants/theme';\n${src}`;
}

function addUseThemeImport(src) {
  if (/from '@\/hooks\/useTheme'/.test(src)) return src;
  const themeImport = src.match(/import\s+\{[^}]+\}\s+from\s+'@\/constants\/theme';/);
  if (themeImport) {
    return src.replace(themeImport[0], `${themeImport[0]}\nimport { useTheme } from '@/hooks/useTheme';`);
  }
  const firstImport = src.match(/^import .+$/m);
  if (firstImport) {
    return src.replace(firstImport[0], `${firstImport[0]}\nimport { useTheme } from '@/hooks/useTheme';`);
  }
  return `import { useTheme } from '@/hooks/useTheme';\n${src}`;
}

function injectUseTheme(src) {
  const re =
    /((?:export\s+)?(?:default\s+)?function\s+[A-Z][A-Za-z0-9]*\s*(?:<[^>]*>)?\s*\([^)]*\)\s*(?::\s*[^{]+)?\{)/g;
  let injected = 0;
  const next = src.replace(re, (full) => {
    injected += 1;
    return `${full}\n  useTheme();`;
  });
  const fwd = next.replace(
    /((?:export\s+)?const\s+[A-Z][A-Za-z0-9]*\s*=\s*(?:forwardRef|memo)\s*(?:<[^>]*>)?\s*\(\s*(?:function\s+[A-Z][A-Za-z0-9]*)?\s*(?:<[^>]*>)?\s*\([^)]*\)\s*(?::\s*[^{]+)?\{)/g,
    (full) => `${full}\n  useTheme();`,
  );
  return { src: fwd, injected };
}

function alreadyHasUseThemeAtStart(fnOpen, src, idx) {
  const after = src.slice(idx + fnOpen.length, idx + fnOpen.length + 80);
  return /^\s*useTheme\(\)/.test(after);
}

const files = walk(root);
let totalWrapped = 0;
let totalInjected = 0;
let touched = 0;

for (const file of files) {
  if (SKIP.has(file)) continue;
  const original = fs.readFileSync(file, 'utf8');
  if (!original.includes('StyleSheet.create(') && !original.includes("from '@/constants/theme'")) {
    continue;
  }
  if (file.endsWith(`${path.sep}hooks${path.sep}useTheme.ts`)) continue;
  if (file.includes(`${path.sep}ThemeContext.tsx`)) continue;
  if (file.includes(`${path.sep}theme-store.ts`)) continue;

  let src = original;
  const wrap = wrapStyleSheets(src);
  src = wrap.src;

  if (wrap.wrapped > 0) {
    src = addCreateThemedStylesImport(src);
  }

  const usesThemeColors =
    wrap.wrapped > 0 ||
    /\bcolors\./.test(src) ||
    /\bgradients\./.test(src) ||
    /\bsurfaces\./.test(src);

  if (usesThemeColors && /\bfunction\s+[A-Z]/.test(src)) {
    if (!src.includes('useTheme();')) {
      const injected = injectUseTheme(src);
      src = injected.src;
      if (injected.injected > 0) {
        src = addUseThemeImport(src);
        totalInjected += injected.injected;
      }
    }
  }

  if (src !== original) {
    fs.writeFileSync(file, src);
    totalWrapped += wrap.wrapped;
    touched += 1;
    console.log(path.relative(root, file), wrap.wrapped ? `wrap:${wrap.wrapped}` : 'inject');
  }
}

console.log(`DONE files=${touched} wrapped=${totalWrapped} injected=${totalInjected}`);
