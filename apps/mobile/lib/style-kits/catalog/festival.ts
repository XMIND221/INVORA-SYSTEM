import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

export const FESTIVAL_STYLE_KITS = buildCategoryStyleKits('festival', [
  slotToDefinition('festival', 1, { name: 'multicolor', label: 'Multicolor', mood: ['festive'], brief: 'Explosion chromatique, scène multicolore.', palette: surfacePalette('#1E1B4B', '#A855F7', '#F5F3FF'), tags: ['prism-scatter', 'bebas', 'multicolor'] }),
  slotToDefinition('festival', 2, { name: 'tropical', label: 'Tropical', mood: ['festive', 'cultural'], brief: 'Vert tropical, soleil, vibes estivales.', palette: surfacePalette('#052E16', '#22C55E', '#F0FDF4'), tags: ['floral-frame', 'dancing-script', 'tropical'] }),
  slotToDefinition('festival', 3, { name: 'afrobeat', label: 'Afrobeat', mood: ['cultural', 'festive'], brief: 'Kente festif, rythmes afro, danse.', palette: surfacePalette('#1A1028', '#F59E0B', '#FFFBEB'), tags: ['kente-band', 'cormorant', 'afrobeat'] }),
  slotToDefinition('festival', 4, { name: 'nocturne', label: 'Nocturne', mood: ['festive', 'modern'], brief: 'Nuit électrique, rouge néon, foule.', palette: surfacePalette('#0A0A0A', '#E11D48', '#FAFAFA'), tags: ['neon-grid', 'future', 'nocturne'] }),
  slotToDefinition('festival', 5, { name: 'prestige_vip', label: 'Prestige VIP', mood: ['elegant'], brief: 'Zone VIP, pourpre premium, accès exclusif.', palette: surfacePalette('#09090B', '#EAB308', '#FAFAFA'), tags: ['diamond-frame', 'noir-luxe', 'vip'] }),
  slotToDefinition('festival', 6, { name: 'sunset_stage', label: 'Sunset Stage', mood: ['festive', 'intimate'], brief: 'Scène au coucher du soleil, chaleur du soir.', palette: surfacePalette('#FFFBEB', '#D97706', '#78350F'), tags: ['gold-foil', 'playfair', 'sunset'] }),
  slotToDefinition('festival', 7, { name: 'urban_block', label: 'Urban Block', mood: ['modern', 'festive'], brief: 'Bloc urbain, graffiti typographique.', palette: surfacePalette('#18181B', '#F59E0B', '#FAFAFA'), tags: ['ticket-perforation', 'bebas', 'urban'] }),
  slotToDefinition('festival', 8, { name: 'crystal_night', label: 'Crystal Night', mood: ['modern', 'elegant'], brief: 'Nuit cristalline, prisme lumineux.', palette: surfacePalette('#0F172A', '#38BDF8', '#F8FAFC'), tags: ['glass-prism', 'cormorant', 'crystal'] }),
  slotToDefinition('festival', 9, { name: 'heritage_fest', label: 'Heritage Fest', mood: ['cultural'], brief: 'Patrimoine célébré, pourpre et laurier.', palette: surfacePalette('#0C0A09', '#9D88E6', '#FAFAF9'), tags: ['laurel-corners', 'libre-baskerville', 'heritage'] }),
  slotToDefinition('festival', 10, { name: 'open_air', label: 'Open Air', mood: ['festive', 'intimate'], brief: 'Plein air, polaroid souvenirs, liberté.', palette: surfacePalette('#1C1917', '#FB7185', '#FAFAF9'), tags: ['polaroid-stack', 'intimate', 'openair'] }),
]);
