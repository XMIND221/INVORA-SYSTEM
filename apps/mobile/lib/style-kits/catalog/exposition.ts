import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

export const EXPOSITION_STYLE_KITS = buildCategoryStyleKits('exposition', [
  slotToDefinition('exposition', 1, { name: 'galerie_blanche', label: 'Galerie Blanche', mood: ['modern', 'elegant'], brief: 'Galerie blanche, art respire, minimal.', palette: surfacePalette('#FAFAFA', '#6366F1', '#171717'), tags: ['swiss-grid', 'hairline', 'gallery'] }),
  slotToDefinition('exposition', 2, { name: 'vernissage_noir', label: 'Vernissage Noir', mood: ['elegant'], brief: 'Vernissage nocturne, contraste fort.', palette: surfacePalette('#0A0A0A', '#FAFAFA', '#FAFAFA'), tags: ['noir-luxe', 'libre-baskerville', 'vernissage'] }),
  slotToDefinition('exposition', 3, { name: 'art_contemporain', label: 'Art Contemporain', mood: ['modern', 'festive'], brief: 'Art contemporain, violet audacieux.', palette: surfacePalette('#1E1B4B', '#A855F7', '#F5F3FF'), tags: ['prism-scatter', 'bebas', 'contemporary'] }),
  slotToDefinition('exposition', 4, { name: 'heritage_culture', label: 'Heritage Culture', mood: ['cultural'], brief: 'Patrimoine culturel, pourpre chaud, histoire.', palette: surfacePalette('#FFFBEB', '#D97706', '#78350F'), tags: ['kente-band', 'cormorant', 'heritage'] }),
  slotToDefinition('exposition', 5, { name: 'curator_premium', label: 'Curator Premium', mood: ['elegant'], brief: 'Curateur premium, pourpre discret, sélection.', palette: surfacePalette('#09090B', '#EAB308', '#FAFAFA'), tags: ['diamond-frame', 'playfair', 'curator'] }),
  slotToDefinition('exposition', 6, { name: 'sculpture_hall', label: 'Sculpture Hall', mood: ['elegant', 'modern'], brief: 'Hall sculpture, monument centré, majesté.', palette: surfacePalette('#0C0A09', '#9D88E6', '#FAFAF9'), tags: ['monument-center', 'playfair', 'sculpture'] }),
  slotToDefinition('exposition', 7, { name: 'digital_art', label: 'Digital Art', mood: ['modern'], brief: 'Art digital, néon grid, futur.', palette: surfacePalette('#18181B', '#22D3EE', '#FAFAFA'), tags: ['neon-grid', 'future', 'digital'] }),
  slotToDefinition('exposition', 8, { name: 'photography_show', label: 'Photography Show', mood: ['intimate', 'modern'], brief: 'Expo photo, polaroid, instantané.', palette: surfacePalette('#1C1917', '#FB7185', '#FAFAF9'), tags: ['polaroid-stack', 'intimate', 'photo'] }),
  slotToDefinition('exposition', 9, { name: 'installation_light', label: 'Installation Light', mood: ['modern', 'festive'], brief: 'Installation lumineuse, prisme verre.', palette: surfacePalette('#0F172A', '#38BDF8', '#F8FAFC'), tags: ['glass-prism', 'cormorant', 'installation'] }),
  slotToDefinition('exposition', 10, { name: 'salon_pro', label: 'Salon Pro', mood: ['modern', 'elegant'], brief: 'Salon professionnel, ticket stand, pro.', palette: surfacePalette('#1E293B', '#0EA5E9', '#F8FAFC'), tags: ['ticket-perforation', 'space-grotesk', 'salon'] }),
]);
