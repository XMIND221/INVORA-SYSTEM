import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

export const FORMATION_STYLE_KITS = buildCategoryStyleKits('formation', [
  slotToDefinition('formation', 1, { name: 'academique', label: 'Académique', mood: ['elegant'], brief: 'Vert académique, rigueur pédagogique.', palette: surfacePalette('#F0FDF4', '#16A34A', '#14532D'), tags: ['swiss-grid', 'libre-baskerville', 'academic'] }),
  slotToDefinition('formation', 2, { name: 'workshop_dynamique', label: 'Workshop Dynamique', mood: ['festive', 'modern'], brief: 'Orange énergie, atelier participatif.', palette: surfacePalette('#FFF7ED', '#EA580C', '#7C2D12'), tags: ['ticket-perforation', 'bebas', 'workshop'] }),
  slotToDefinition('formation', 3, { name: 'pro_certif', label: 'Pro Certif', mood: ['modern', 'elegant'], brief: 'Bleu certification, crédibilité pro.', palette: surfacePalette('#0F172A', '#3B82F6', '#F1F5F9'), tags: ['diamond-frame', 'playfair', 'certif'] }),
  slotToDefinition('formation', 4, { name: 'digital_learning', label: 'Digital Learning', mood: ['modern'], brief: 'Violet digital, e-learning premium.', palette: surfacePalette('#1E1B4B', '#818CF8', '#EEF2FF'), tags: ['neon-grid', 'space-grotesk', 'digital'] }),
  slotToDefinition('formation', 5, { name: 'expert_premium', label: 'Expert Premium', mood: ['elegant'], brief: 'Or expert, masterclass haut de gamme.', palette: surfacePalette('#09090B', '#EAB308', '#FAFAFA'), tags: ['gold-frame', 'noir-luxe', 'expert'] }),
  slotToDefinition('formation', 6, { name: 'hands_on_lab', label: 'Hands-On Lab', mood: ['modern', 'festive'], brief: 'Lab pratique, circuit tech, expérimentation.', palette: surfacePalette('#18181B', '#22D3EE', '#FAFAFA'), tags: ['circuit-rail', 'future', 'lab'] }),
  slotToDefinition('formation', 7, { name: 'heritage_wisdom', label: 'Heritage Wisdom', mood: ['cultural', 'elegant'], brief: 'Sagesse transmise, kente pédagogique.', palette: surfacePalette('#1A1028', '#F59E0B', '#FFFBEB'), tags: ['kente-band', 'cormorant', 'wisdom'] }),
  slotToDefinition('formation', 8, { name: 'minimal_focus', label: 'Minimal Focus', mood: ['modern', 'intimate'], brief: 'Focus minimal, distraction zéro.', palette: surfacePalette('#FAFAFA', '#171717', '#171717'), tags: ['hairline', 'inter', 'focus'] }),
  slotToDefinition('formation', 9, { name: 'creative_studio', label: 'Creative Studio', mood: ['festive', 'modern'], brief: 'Studio créatif, couleurs inspirantes.', palette: surfacePalette('#1E1B4B', '#A855F7', '#F5F3FF'), tags: ['prism-scatter', 'dancing-script', 'creative'] }),
  slotToDefinition('formation', 10, { name: 'intensive_bootcamp', label: 'Intensive Bootcamp', mood: ['modern'], brief: 'Bootcamp intensif, typo display, urgence.', palette: surfacePalette('#0A0A0A', '#E11D48', '#FAFAFA'), tags: ['monument-center', 'bebas', 'bootcamp'] }),
]);
