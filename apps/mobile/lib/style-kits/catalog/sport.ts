import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

export const SPORT_STYLE_KITS = buildCategoryStyleKits('sport', [
  slotToDefinition('sport', 1, { name: 'stadium_energy', label: 'Stadium Energy', mood: ['festive'], brief: 'Énergie stade, vert pelouse, tribune.', palette: surfacePalette('#052E16', '#22C55E', '#F0FDF4'), tags: ['monument-center', 'bebas', 'stadium'] }),
  slotToDefinition('sport', 2, { name: 'champion_gold', label: 'Champion Pourpre', mood: ['elegant', 'festive'], brief: 'Champion or, podium, victoire.', palette: surfacePalette('#0C0A09', '#9D88E6', '#FAFAF9'), tags: ['gold-frame', 'playfair', 'champion'] }),
  slotToDefinition('sport', 3, { name: 'team_spirit', label: 'Team Spirit', mood: ['festive'], brief: 'Esprit équipe, bleu collectif, union.', palette: surfacePalette('#0F172A', '#3B82F6', '#F1F5F9'), tags: ['editorial-rule', 'space-grotesk', 'team'] }),
  slotToDefinition('sport', 4, { name: 'urban_sport', label: 'Urban Sport', mood: ['modern', 'festive'], brief: 'Sport urbain, orange street, dynamisme.', palette: surfacePalette('#18181B', '#F59E0B', '#FAFAFA'), tags: ['ticket-perforation', 'bebas', 'urban'] }),
  slotToDefinition('sport', 5, { name: 'elite_competition', label: 'Elite Competition', mood: ['elegant'], brief: 'Compétition élite, diamant, excellence.', palette: surfacePalette('#09090B', '#EAB308', '#FAFAFA'), tags: ['diamond-frame', 'noir-luxe', 'elite'] }),
  slotToDefinition('sport', 6, { name: 'match_day', label: 'Match Day', mood: ['festive'], brief: 'Jour de match, rouge passion, adrénaline.', palette: surfacePalette('#0A0A0A', '#E11D48', '#FAFAFA'), tags: ['neon-grid', 'bebas', 'matchday'] }),
  slotToDefinition('sport', 7, { name: 'african_cup', label: 'African Cup', mood: ['cultural', 'festive'], brief: 'Coupe africaine, kente sportif, fierté.', palette: surfacePalette('#1A1028', '#F59E0B', '#FFFBEB'), tags: ['kente-band', 'cormorant', 'africa'] }),
  slotToDefinition('sport', 8, { name: 'extreme_action', label: 'Extreme Action', mood: ['modern', 'festive'], brief: 'Action extrême, glitch motion, intensité.', palette: surfacePalette('#1E1B4B', '#A855F7', '#F5F3FF'), tags: ['circuit-rail', 'future', 'extreme'] }),
  slotToDefinition('sport', 9, { name: 'fitness_challenge', label: 'Fitness Challenge', mood: ['modern'], brief: 'Défi fitness, cyan énergie, performance.', palette: surfacePalette('#0F172A', '#22D3EE', '#F1F5F9'), tags: ['neon-grid', 'space-grotesk', 'fitness'] }),
  slotToDefinition('sport', 10, { name: 'victory_lap', label: 'Victory Lap', mood: ['festive', 'elegant'], brief: 'Tour de victoire, foil pourpre, célébration.', palette: surfacePalette('#FFFBEB', '#D97706', '#78350F'), tags: ['gold-foil', 'libre-baskerville', 'victory'] }),
]);
