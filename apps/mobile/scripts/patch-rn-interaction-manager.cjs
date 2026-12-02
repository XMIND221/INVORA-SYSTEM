const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const shimSrc = path.join(root, 'shims', 'interaction-manager.js');
const shimDest = path.join(
  root,
  'node_modules',
  'react-native',
  'Libraries',
  'Interaction',
  'InteractionManager.js',
);
const indexPath = path.join(root, 'node_modules', 'react-native', 'index.js');

const replacement = `Object.defineProperty(module.exports, 'InteractionManager', {
  configurable: true,
  get() {
    return require('./Libraries/Interaction/InteractionManager');
  },
});
`;

const throwing = `if (__DEV__) {
  /* $FlowFixMe[prop-missing] This is intentional: Flow will error when
   * attempting to access InteractionManager. */
  /* $FlowFixMe[invalid-export] This is intentional: Flow will error when
   * attempting to access InteractionManager. */
  Object.defineProperty(module.exports, 'InteractionManager', {
    configurable: true,
    get() {
      invariant(
        false,
        'InteractionManager has been removed from react-native core. ' +
          'Please refactor long tasks into smaller ones, and use ' +
          "'requestIdleCallback' instead.",
      );
    },
  });
}`;

fs.mkdirSync(path.dirname(shimDest), { recursive: true });
fs.copyFileSync(shimSrc, shimDest);

const index = fs.readFileSync(indexPath, 'utf8');
if (index.includes("return require('./Libraries/Interaction/InteractionManager')")) {
  process.exit(0);
}
if (!index.includes(throwing)) {
  console.error('patch-rn-interaction-manager: bloc React Native introuvable');
  process.exit(1);
}
fs.writeFileSync(indexPath, index.replace(throwing, replacement));
