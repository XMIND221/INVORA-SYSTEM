import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

export const SOIREE_PRIVEE_STYLE_KITS = buildCategoryStyleKits('soiree_privee', [
  slotToDefinition('soiree_privee', 1, { name: 'intime_chic', label: 'Intime Chic', mood: ['intimate', 'elegant'], brief: 'Soirée intime, rose discret, chic.', palette: surfacePalette('#1C1917', '#FB7185', '#FAFAF9'), tags: ['polaroid-stack', 'libre-baskerville', 'intimate'] }),
  slotToDefinition('soiree_privee', 2, { name: 'cocktail_luxe', label: 'Cocktail Luxe', mood: ['elegant'], brief: 'Cocktail luxe, pourpre noir, raffinement.', palette: surfacePalette('#0C0A09', '#9D88E6', '#FAFAF9'), tags: ['gold-frame', 'playfair', 'cocktail'] }),
  slotToDefinition('soiree_privee', 3, { name: 'rooftop_night', label: 'Rooftop Night', mood: ['modern', 'festive'], brief: 'Rooftop nocturne, néon ville, skyline.', palette: surfacePalette('#0A0A0A', '#E11D48', '#FAFAFA'), tags: ['neon-grid', 'bebas', 'rooftop'] }),
  slotToDefinition('soiree_privee', 4, { name: 'secret_garden', label: 'Secret Garden', mood: ['intimate'], brief: 'Jardin secret, vert doux, whispers.', palette: surfacePalette('#052E16', '#22C55E', '#F0FDF4'), tags: ['floral-frame', 'dancing-script', 'garden'] }),
  slotToDefinition('soiree_privee', 5, { name: 'exclusive_club', label: 'Exclusive Club', mood: ['elegant'], brief: 'Club exclusif, diamant, accès restreint.', palette: surfacePalette('#09090B', '#EAB308', '#FAFAFA'), tags: ['diamond-frame', 'noir-luxe', 'club'] }),
  slotToDefinition('soiree_privee', 6, { name: 'velvet_lounge', label: 'Velvet Lounge', mood: ['intimate', 'elegant'], brief: 'Velours lounge, noir fumé, jazz doux.', palette: surfacePalette('#1A1028', '#818CF8', '#EEF2FF'), tags: ['editorial-rule', 'cormorant', 'lounge'] }),
  slotToDefinition('soiree_privee', 7, { name: 'moonlit_dinner', label: 'Moonlit Dinner', mood: ['intimate', 'elegant'], brief: 'Dîner au clair de lune, script romantique.', palette: surfacePalette('#F8F6F0', '#8A79B2', '#1A1A1A'), tags: ['floral-frame', 'dancing-script', 'moonlit'] }),
  slotToDefinition('soiree_privee', 8, { name: 'modern_mixer', label: 'Modern Mixer', mood: ['modern'], brief: 'Mixer moderne, grille suisse, networking.', palette: surfacePalette('#FAFAFA', '#6366F1', '#171717'), tags: ['swiss-grid', 'space-grotesk', 'mixer'] }),
  slotToDefinition('soiree_privee', 9, { name: 'afro_night', label: 'Afro Night', mood: ['cultural', 'festive'], brief: 'Nuit afro, kente festif, danse.', palette: surfacePalette('#1A1028', '#F59E0B', '#FFFBEB'), tags: ['kente-band', 'cormorant', 'afro'] }),
  slotToDefinition('soiree_privee', 10, { name: 'crystal_evening', label: 'Crystal Evening', mood: ['elegant', 'modern'], brief: 'Soirée cristal, prisme verre, féerie.', palette: surfacePalette('#0F172A', '#38BDF8', '#F8FAFC'), tags: ['prism-scatter', 'glass-prism', 'crystal'] }),
]);
