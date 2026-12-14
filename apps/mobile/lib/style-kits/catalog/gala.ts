import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

export const GALA_STYLE_KITS = buildCategoryStyleKits('gala', [
  slotToDefinition('gala', 1, { name: 'black_tie', label: 'Black Tie', mood: ['elegant'], brief: 'Smoking et robe, pourpre discret, gala nocturne.', palette: surfacePalette('#0C0A09', '#9D88E6', '#FAFAF9'), tags: ['gold-frame', 'playfair', 'blacktie'] }),
  slotToDefinition('gala', 2, { name: 'red_carpet', label: 'Red Carpet', mood: ['festive', 'elegant'], brief: 'Tapis rouge, flashs, star power.', palette: surfacePalette('#1A1028', '#E11D48', '#FFFFFF'), tags: ['diamond-frame', 'bebas', 'redcarpet'] }),
  slotToDefinition('gala', 3, { name: 'charity_elegance', label: 'Charity Élégance', mood: ['elegant', 'intimate'], brief: 'Charité raffinée, blanc et pourpre doux.', palette: surfacePalette('#F8F6F0', '#8A79B2', '#1A1A1A'), tags: ['laurel-corners', 'libre-baskerville', 'charity'] }),
  slotToDefinition('gala', 4, { name: 'african_royalty', label: 'African Royalty', mood: ['cultural', 'elegant'], brief: 'Royauté africaine, kente majestueux.', palette: surfacePalette('#1A1028', '#F59E0B', '#FFFBEB'), tags: ['kente-band', 'cormorant', 'royalty'] }),
  slotToDefinition('gala', 5, { name: 'diamond_night', label: 'Diamond Night', mood: ['elegant'], brief: 'Nuit diamant, luxe absolu, scintillement.', palette: surfacePalette('#09090B', '#EAB308', '#FAFAFA'), tags: ['diamond-frame', 'noir-luxe', 'diamond'] }),
  slotToDefinition('gala', 6, { name: 'crystal_ball', label: 'Crystal Ball', mood: ['elegant', 'festive'], brief: 'Bal cristal, prisme verre, féerie.', palette: surfacePalette('#0F172A', '#38BDF8', '#F8FAFC'), tags: ['prism-scatter', 'glass-edge', 'ball'] }),
  slotToDefinition('gala', 7, { name: 'opera_night', label: 'Opéra Night', mood: ['elegant', 'cultural'], brief: 'Soirée opéra, serif théâtral, velours.', palette: surfacePalette('#0A0A0A', '#FAFAFA', '#FAFAFA'), tags: ['editorial-rule', 'playfair', 'opera'] }),
  slotToDefinition('gala', 8, { name: 'golden_era', label: 'Années folles', mood: ['elegant', 'cultural'], brief: 'Années folles, finition premium, nostalgia luxe.', palette: surfacePalette('#FFFBEB', '#D97706', '#78350F'), tags: ['gold-foil', 'dancing-script', 'golden'] }),
  slotToDefinition('gala', 9, { name: 'modern_gala', label: 'Modern Gala', mood: ['modern', 'elegant'], brief: 'Gala contemporain, grille suisse, minimal luxe.', palette: surfacePalette('#FAFAFA', '#6366F1', '#171717'), tags: ['swiss-grid', 'space-grotesk', 'modern'] }),
  slotToDefinition('gala', 10, { name: 'vip_soiree', label: 'VIP Soirée', mood: ['elegant', 'intimate'], brief: 'Soirée VIP intime, polaroid exclusif.', palette: surfacePalette('#1C1917', '#FB7185', '#FAFAF9'), tags: ['polaroid-stack', 'intimate', 'vip'] }),
]);
