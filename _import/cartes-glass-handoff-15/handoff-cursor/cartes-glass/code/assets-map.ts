// Résolution des chemins du pack vers des require() Metro.
// Copier images/ et brand/ dans apps/mobile/assets/invora-glass/, puis compléter la table (une ligne par fichier).
// Les .svg passent par react-native-svg-transformer ; sinon exporter les SVG en PNG @3x et changer l'extension ici.
const MAP: Record<string, any> = {
  // 'images/types/photo-01.jpg': require('../../assets/invora-glass/images/types/photo-01.jpg'),
  // 'brand/symbol-white.svg': require('../../assets/invora-glass/brand/symbol-white.svg'),
};

export const glassAsset = (p: string) => {
  const s = MAP[p];
  if (!s) throw new Error('Asset Glass manquant dans assets-map.ts : ' + p);
  return s;
};
