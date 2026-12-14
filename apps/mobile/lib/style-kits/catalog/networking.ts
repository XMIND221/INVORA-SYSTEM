import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

export const NETWORKING_STYLE_KITS = buildCategoryStyleKits('networking', [
  slotToDefinition('networking', 1, { name: 'business_connect', label: 'Business Connect', mood: ['modern', 'elegant'], brief: 'Connexions pro, pourpre discret, confiance.', palette: surfacePalette('#18181B', '#F59E0B', '#FAFAFA'), tags: ['editorial-rule', 'space-grotesk', 'business'] }),
  slotToDefinition('networking', 2, { name: 'startup_hub', label: 'Startup Hub', mood: ['modern'], brief: 'Hub startup, cyan innovation, pitch.', palette: surfacePalette('#0F172A', '#22D3EE', '#F1F5F9'), tags: ['neon-grid', 'future', 'startup'] }),
  slotToDefinition('networking', 3, { name: 'executive_club', label: 'Executive Club', mood: ['elegant'], brief: 'Club exécutif, noir et pourpre, élites.', palette: surfacePalette('#0C0A09', '#9D88E6', '#FAFAF9'), tags: ['gold-frame', 'playfair', 'executive'] }),
  slotToDefinition('networking', 4, { name: 'afrique_rising', label: 'Afrique Rising', mood: ['cultural', 'modern'], brief: 'Afrique montante, kente moderne, ambition.', palette: surfacePalette('#1A1028', '#22C55E', '#F0FDF4'), tags: ['kente-band', 'cormorant', 'africa'] }),
  slotToDefinition('networking', 5, { name: 'elite_network', label: 'Élite Network', mood: ['elegant'], brief: 'Réseau élite, diamant, exclusivité.', palette: surfacePalette('#09090B', '#EAB308', '#FAFAFA'), tags: ['diamond-frame', 'noir-luxe', 'elite'] }),
  slotToDefinition('networking', 6, { name: 'minimal_meet', label: 'Minimal Meet', mood: ['modern', 'intimate'], brief: 'Rencontre épurée, focus connexion.', palette: surfacePalette('#FAFAFA', '#171717', '#171717'), tags: ['swiss-grid', 'hairline', 'minimal'] }),
  slotToDefinition('networking', 7, { name: 'cocktail_mixer', label: 'Cocktail Mixer', mood: ['festive', 'elegant'], brief: 'Cocktail networking, script élégant.', palette: surfacePalette('#1C1917', '#FB7185', '#FAFAF9'), tags: ['floral-frame', 'dancing-script', 'cocktail'] }),
  slotToDefinition('networking', 8, { name: 'tech_bridge', label: 'Tech Bridge', mood: ['modern'], brief: 'Pont tech, circuit connexions, data.', palette: surfacePalette('#1E1B4B', '#818CF8', '#EEF2FF'), tags: ['circuit-rail', 'space-grotesk', 'tech'] }),
  slotToDefinition('networking', 9, { name: 'summit_round', label: 'Summit Round', mood: ['elegant', 'modern'], brief: 'Tables rondes summit, prisme insight.', palette: surfacePalette('#0F172A', '#38BDF8', '#F8FAFC'), tags: ['prism-scatter', 'glass-prism', 'summit'] }),
  slotToDefinition('networking', 10, { name: 'power_lunch', label: 'Power Lunch', mood: ['elegant'], brief: 'Déjeuner power, typographie monumentale.', palette: surfacePalette('#1E293B', '#0EA5E9', '#F8FAFC'), tags: ['monument-center', 'libre-baskerville', 'power'] }),
]);
