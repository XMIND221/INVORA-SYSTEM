import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

export const EXPERIENCE_VIP_STYLE_KITS = buildCategoryStyleKits('experience_vip', [
  slotToDefinition('experience_vip', 1, { name: 'platinum', label: 'Platinum', mood: ['elegant'], brief: 'Platinum tier, pourpre froid, ultra-premium.', palette: surfacePalette('#09090B', '#EAB308', '#FAFAFA'), tags: ['diamond-frame', 'noir-luxe', 'platinum'] }),
  slotToDefinition('experience_vip', 2, { name: 'gold_signature', label: 'Signature Pourpre', mood: ['elegant'], brief: 'Signature pourpre, prestige absolu.', palette: surfacePalette('#0C0A09', '#9D88E6', '#FAFAF9'), tags: ['gold-frame', 'playfair', 'gold'] }),
  slotToDefinition('experience_vip', 3, { name: 'diamond_access', label: 'Diamond Access', mood: ['elegant', 'modern'], brief: 'Accès diamant, violet exclusif.', palette: surfacePalette('#1A1028', '#818CF8', '#EEF2FF'), tags: ['prism-scatter', 'glass-prism', 'diamond'] }),
  slotToDefinition('experience_vip', 4, { name: 'royal_africa', label: 'Royal Africa', mood: ['cultural', 'elegant'], brief: 'Royauté africaine VIP, kente royal.', palette: surfacePalette('#1A1028', '#F59E0B', '#FFFBEB'), tags: ['kente-band', 'cormorant', 'royal'] }),
  slotToDefinition('experience_vip', 5, { name: 'ultra_exclusive', label: 'Ultra Exclusive', mood: ['elegant'], brief: 'Ultra exclusif, noir pur, blanc seul.', palette: surfacePalette('#0A0A0A', '#FAFAFA', '#FAFAFA'), tags: ['hairline', 'libre-baskerville', 'ultra'] }),
  slotToDefinition('experience_vip', 6, { name: 'concierge_luxe', label: 'Concierge Luxe', mood: ['elegant', 'intimate'], brief: 'Concierge personnel, script raffiné.', palette: surfacePalette('#F8F6F0', '#8A79B2', '#1A1A1A'), tags: ['floral-frame', 'dancing-script', 'concierge'] }),
  slotToDefinition('experience_vip', 7, { name: 'private_jet', label: 'Private Jet', mood: ['modern', 'elegant'], brief: 'Jet privé, cyan altitude, horizon.', palette: surfacePalette('#0F172A', '#22D3EE', '#F1F5F9'), tags: ['neon-grid', 'space-grotesk', 'jet'] }),
  slotToDefinition('experience_vip', 8, { name: 'red_carpet_vip', label: 'Red Carpet VIP', mood: ['festive', 'elegant'], brief: 'Tapis rouge VIP, flashs, star.', palette: surfacePalette('#1A1028', '#E11D48', '#FFFFFF'), tags: ['monument-center', 'bebas', 'redcarpet'] }),
  slotToDefinition('experience_vip', 9, { name: 'members_only', label: 'Members Only', mood: ['elegant', 'intimate'], brief: 'Members only, polaroid exclusif.', palette: surfacePalette('#1C1917', '#FB7185', '#FAFAF9'), tags: ['polaroid-stack', 'intimate', 'members'] }),
  slotToDefinition('experience_vip', 10, { name: 'legacy_circle', label: 'Legacy Circle', mood: ['cultural', 'elegant'], brief: 'Cercle legacy, foil pourpre, héritage.', palette: surfacePalette('#FFFBEB', '#D97706', '#78350F'), tags: ['gold-foil', 'libre-baskerville', 'legacy'] }),
]);
