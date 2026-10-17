/**
 * Empêche Expo d’annoncer 192.168.137.x (hotspot Windows) à Expo Go.
 */
const os = require('os');
const orig = os.networkInterfaces.bind(os);

os.networkInterfaces = function networkInterfaces() {
  const all = orig();
  const filtered = {};
  for (const [name, addrs] of Object.entries(all)) {
    const keep = (addrs || []).filter((a) => {
      const ip = String(a.address || '');
      if (ip.startsWith('192.168.137.')) return false;
      if (ip.startsWith('169.254.')) return false;
      return true;
    });
    if (keep.length) filtered[name] = keep;
  }
  return filtered;
};
