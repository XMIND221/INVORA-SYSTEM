import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

export const BAPTEME_STYLE_KITS = buildCategoryStyleKits('bapteme', [
  slotToDefinition('bapteme', 1, { name: 'ciel_ange', label: 'Ciel Ange', mood: ['elegant', 'intimate'], brief: 'Bleu ciel doux, sérénité angélique.', palette: surfacePalette('#E8F4FC', '#4A90D9', '#1A2B3C'), tags: ['glass-prism', 'cormorant', 'airy'] }),
  slotToDefinition('bapteme', 2, { name: 'douceur_pastel', label: 'Douceur Pastel', mood: ['intimate'], brief: 'Rose pastel, script tendre, famille unie.', palette: surfacePalette('#FDF2F8', '#EC4899', '#831843'), tags: ['floral-frame', 'dancing-script', 'intimate'] }),
  slotToDefinition('bapteme', 3, { name: 'tradition_famille', label: 'Tradition Famille', mood: ['cultural'], brief: 'Or chaud, héritage familial, cérémonie intime.', palette: surfacePalette('#FFFBEB', '#D97706', '#78350F'), tags: ['kente-band', 'libre-baskerville', 'heritage'] }),
  slotToDefinition('bapteme', 4, { name: 'moderne_joyeux', label: 'Moderne Joyeux', mood: ['festive', 'modern'], brief: 'Vert frais, joie contemporaine, sourires.', palette: surfacePalette('#F0FDF4', '#16A34A', '#14532D'), tags: ['swiss-grid', 'space-grotesk', 'modern'] }),
  slotToDefinition('bapteme', 5, { name: 'luxe_serenite', label: 'Luxe Sérénité', mood: ['elegant'], brief: 'Blanc pur, argent discret, calme premium.', palette: surfacePalette('#F8FAFC', '#64748B', '#0F172A'), tags: ['hairline', 'libre-baskerville', 'minimal'] }),
  slotToDefinition('bapteme', 6, { name: 'heritage_sacred', label: 'Heritage Sacred', mood: ['cultural', 'elegant'], brief: 'Or sacré, cadre laurier, tradition respectée.', palette: surfacePalette('#0C0A09', '#D4AF37', '#FAFAF9'), tags: ['laurel-corners', 'playfair', 'prestige'] }),
  slotToDefinition('bapteme', 7, { name: 'garden_blessing', label: 'Garden Blessing', mood: ['intimate'], brief: 'Jardin fleuri, lumière filtrée, bénédiction douce.', palette: surfacePalette('#F8F6F0', '#C9A962', '#1A1A1A'), tags: ['floral-frame', 'dancing-script', 'garden'] }),
  slotToDefinition('bapteme', 8, { name: 'crystal_grace', label: 'Crystal Grace', mood: ['elegant', 'modern'], brief: 'Prisme cristal, grâce lumineuse, modernité.', palette: surfacePalette('#0F172A', '#38BDF8', '#F8FAFC'), tags: ['prism-scatter', 'glass-edge', 'crystal'] }),
  slotToDefinition('bapteme', 9, { name: 'polaroid_memories', label: 'Polaroid Memories', mood: ['intimate'], brief: 'Souvenirs instantanés, polaroid empilés.', palette: surfacePalette('#1C1917', '#FB7185', '#FAFAF9'), tags: ['polaroid-stack', 'libre-baskerville', 'memories'] }),
  slotToDefinition('bapteme', 10, { name: 'celebration_light', label: 'Celebration Light', mood: ['festive'], brief: 'Confettis visuels, fête lumineuse, joie partagée.', palette: surfacePalette('#1E1B4B', '#A855F7', '#F5F3FF'), tags: ['ticket-perforation', 'bebas', 'festive'] }),
]);
