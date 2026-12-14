import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

export const ENTREPRISE_STYLE_KITS = buildCategoryStyleKits('entreprise', [
  slotToDefinition('entreprise', 1, { name: 'corporate_standard', label: 'Corporate Standard', mood: ['modern', 'elegant'], brief: 'Identité corporate, bleu confiance.', palette: surfacePalette('#1E293B', '#0EA5E9', '#F8FAFC'), tags: ['swiss-grid', 'space-grotesk', 'corporate'] }),
  slotToDefinition('entreprise', 2, { name: 'brand_identity', label: 'Brand Identity', mood: ['modern'], brief: 'Marque forte, bleu brand, cohérence.', palette: surfacePalette('#0F172A', '#3B82F6', '#F1F5F9'), tags: ['editorial-rule', 'inter', 'brand'] }),
  slotToDefinition('entreprise', 3, { name: 'annual_meeting', label: 'Annual Meeting', mood: ['elegant'], brief: 'AG annuelle, noir exécutif, sérieux.', palette: surfacePalette('#18181B', '#FAFAFA', '#FAFAFA'), tags: ['noir-luxe', 'libre-baskerville', 'annual'] }),
  slotToDefinition('entreprise', 4, { name: 'innovation_day', label: 'Innovation Day', mood: ['modern', 'festive'], brief: 'Journée innovation, vert forward.', palette: surfacePalette('#052E16', '#22C55E', '#F0FDF4'), tags: ['neon-grid', 'future', 'innovation'] }),
  slotToDefinition('entreprise', 5, { name: 'executive_summit', label: 'Executive Summit', mood: ['elegant'], brief: 'Summit direction, pourpre premium.', palette: surfacePalette('#09090B', '#EAB308', '#FAFAFA'), tags: ['diamond-frame', 'playfair', 'summit'] }),
  slotToDefinition('entreprise', 6, { name: 'product_launch', label: 'Product Launch', mood: ['modern', 'festive'], brief: 'Lancement produit, typo display, impact.', palette: surfacePalette('#0A0A0A', '#E11D48', '#FAFAFA'), tags: ['monument-center', 'bebas', 'launch'] }),
  slotToDefinition('entreprise', 7, { name: 'team_building', label: 'Team Building', mood: ['festive'], brief: 'Esprit équipe, couleurs vives, cohésion.', palette: surfacePalette('#1E1B4B', '#A855F7', '#F5F3FF'), tags: ['prism-scatter', 'bebas', 'team'] }),
  slotToDefinition('entreprise', 8, { name: 'africa_business', label: 'Africa Business', mood: ['cultural', 'modern'], brief: 'Business africain, kente corporate.', palette: surfacePalette('#1A1028', '#22C55E', '#F0FDF4'), tags: ['kente-band', 'cormorant', 'africa'] }),
  slotToDefinition('entreprise', 9, { name: 'tech_corporate', label: 'Tech Corporate', mood: ['modern'], brief: 'Tech corporate, circuit data, SaaS.', palette: surfacePalette('#18181B', '#22D3EE', '#FAFAFA'), tags: ['circuit-rail', 'space-grotesk', 'tech'] }),
  slotToDefinition('entreprise', 10, { name: 'premium_retreat', label: 'Premium Retreat', mood: ['elegant', 'intimate'], brief: 'Retraite premium, script raffiné.', palette: surfacePalette('#F8F6F0', '#8A79B2', '#1A1A1A'), tags: ['floral-frame', 'dancing-script', 'retreat'] }),
]);
