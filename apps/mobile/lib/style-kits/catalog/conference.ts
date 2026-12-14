import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

export const CONFERENCE_STYLE_KITS = buildCategoryStyleKits('conference', [
  slotToDefinition('conference', 1, { name: 'corporate_blue', label: 'Corporate Blue', mood: ['modern', 'elegant'], brief: 'Bleu corporate, confiance institutionnelle.', palette: surfacePalette('#0F172A', '#3B82F6', '#F1F5F9'), tags: ['swiss-grid', 'space-grotesk', 'corporate'] }),
  slotToDefinition('conference', 2, { name: 'tech_modern', label: 'Tech Moderne', mood: ['modern'], brief: 'Cyan tech, grille circuit, innovation.', palette: surfacePalette('#18181B', '#22D3EE', '#FAFAFA'), tags: ['neon-grid', 'future', 'tech'] }),
  slotToDefinition('conference', 3, { name: 'executive_noir', label: 'Executive Noir', mood: ['elegant'], brief: 'Noir exécutif, blanc pur, leadership.', palette: surfacePalette('#0A0A0A', '#FAFAFA', '#FAFAFA'), tags: ['noir-luxe', 'libre-baskerville', 'executive'] }),
  slotToDefinition('conference', 4, { name: 'innovation_vert', label: 'Innovation Vert', mood: ['modern'], brief: 'Vert durabilité, vision forward.', palette: surfacePalette('#052E16', '#22C55E', '#F0FDF4'), tags: ['editorial-rule', 'inter', 'green'] }),
  slotToDefinition('conference', 5, { name: 'summit_premium', label: 'Summit Premium', mood: ['elegant'], brief: 'Summit mondial, pourpre discret, prestige.', palette: surfacePalette('#1E293B', '#0EA5E9', '#F8FAFC'), tags: ['diamond-frame', 'playfair', 'summit'] }),
  slotToDefinition('conference', 6, { name: 'editorial_thought', label: 'Editorial Thought', mood: ['modern', 'elegant'], brief: 'Editorial asymétrique, idées fortes.', palette: surfacePalette('#FAFAFA', '#6366F1', '#171717'), tags: ['editorial-rule', 'libre-baskerville', 'editorial'] }),
  slotToDefinition('conference', 7, { name: 'africa_rising', label: 'Africa Rising', mood: ['cultural', 'modern'], brief: 'Kente moderne, Afrique en mouvement.', palette: surfacePalette('#1A1028', '#22C55E', '#F0FDF4'), tags: ['kente-band', 'cormorant', 'africa'] }),
  slotToDefinition('conference', 8, { name: 'crystal_insight', label: 'Crystal Insight', mood: ['modern', 'elegant'], brief: 'Prisme data, insights lumineux.', palette: surfacePalette('#0F172A', '#38BDF8', '#F8FAFC'), tags: ['prism-scatter', 'glass-prism', 'data'] }),
  slotToDefinition('conference', 9, { name: 'keynote_stage', label: 'Keynote Stage', mood: ['festive', 'modern'], brief: 'Scène keynote, typographie monumentale.', palette: surfacePalette('#09090B', '#EAB308', '#FAFAFA'), tags: ['monument-center', 'bebas', 'keynote'] }),
  slotToDefinition('conference', 10, { name: 'network_session', label: 'Network Session', mood: ['modern'], brief: 'Session networking, connexions visuelles.', palette: surfacePalette('#18181B', '#F59E0B', '#FAFAFA'), tags: ['circuit-rail', 'space-grotesk', 'network'] }),
]);
