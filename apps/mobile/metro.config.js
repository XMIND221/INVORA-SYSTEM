const fs = require('fs');
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

process.env.EXPO_NO_METRO_WORKSPACE_ROOT = '1';

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

function win32FixMetroPath(filePath) {
  if (typeof filePath !== 'string' || !filePath) return filePath;
  let next = filePath;
  if (/^\/[A-Za-z]:[\\/]/.test(next)) {
    next = `${next[1].toUpperCase()}:\\${next.slice(4).replace(/\//g, '\\')}`;
  }
  if (/^[A-Za-z]:\\[A-Za-z]:\\/.test(next)) {
    next = next.replace(/^[A-Za-z]:\\/, '');
  }
  return next;
}

try {
  const { RootPathUtils } = require('metro-file-map/src/lib/RootPathUtils');
  const toAbs = RootPathUtils.prototype.normalToAbsolute;
  const toNorm = RootPathUtils.prototype.absoluteToNormal;
  RootPathUtils.prototype.normalToAbsolute = function patchedToAbs(normalPath) {
    return win32FixMetroPath(toAbs.call(this, normalPath));
  };
  RootPathUtils.prototype.absoluteToNormal = function patchedToNorm(absolutePath) {
    return toNorm.call(this, win32FixMetroPath(absolutePath));
  };
} catch {
  /* Metro < version without this module — ignore */
}

try {
  const workerPath = require.resolve('metro-file-map/src/worker.js');
  const workerSrc = fs.readFileSync(workerPath, 'utf8');
  if (!workerSrc.includes('INVORA_WIN_PATH_FIX') && workerSrc.includes('content = fs.readFileSync(filePath);')) {
    fs.writeFileSync(
      workerPath,
      workerSrc.replace(
        'content = fs.readFileSync(filePath);',
        `let p = filePath;\n        // INVORA_WIN_PATH_FIX\n        if (typeof p === "string" && /^[A-Za-z]:\\\\[A-Za-z]:\\\\/.test(p)) p = p.replace(/^[A-Za-z]:\\\\/, "");\n        content = fs.readFileSync(p);`,
      ),
    );
  }
} catch {
  /* optional */
}

const config = getDefaultConfig(projectRoot);

// Expo turns worker threads on. Cloning a 3000-module iOS graph across them
// throws DataCloneError: out of memory. Child processes serialize without that clone.
config.transformer = {
  ...config.transformer,
  unstable_workerThreads: false,
};
// One transform at a time. This PC has 6 GB of RAM; parallel workers exhaust it at the end of the iOS bundle.
config.maxWorkers = 1;

config.watchFolders = [path.resolve(workspaceRoot, 'src/types')];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];
config.server = { ...config.server, unstable_serverRoot: projectRoot };

const assetExts = new Set(config.resolver.assetExts ?? []);
assetExts.add('html');
config.resolver.assetExts = [...assetExts];
config.resolver.sourceExts = (config.resolver.sourceExts ?? []).filter((ext) => ext !== 'html');

const extraBlock = [
  /[\\/]_import[\\/].*/,
  /[\\/]_lovable-import[\\/].*/,
  /[\\/]_ui-package[\\/].*/,
  /[\\/]dist-[^\\/]+[\\/].*/,
  /[\\/]\.tmp-expo-export-fav[\\/].*/,
];
const prev = config.resolver.blockList;
config.resolver.blockList = [
  ...(Array.isArray(prev) ? prev : prev ? [prev] : []),
  ...extraBlock,
];

const expoRequireJs = path.join(
  projectRoot,
  'node_modules',
  '@expo',
  'cli',
  'build',
  'metro-require',
  'require.js',
);
const relativeRequireJs = path.relative(projectRoot, expoRequireJs);
for (const id of [
  '@expo/metro/metro-config/defaults/defaults',
  'metro-config/private/defaults/defaults',
  'metro-config/src/defaults/defaults',
]) {
  try {
    require(id).moduleSystem = relativeRequireJs;
  } catch {
    /* optional */
  }
}

module.exports = config;
