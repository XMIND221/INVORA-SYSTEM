import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

export const CONCERT_STYLE_KITS = buildCategoryStyleKits('concert', [
  slotToDefinition('concert', 1, { name: 'arena_explosion', label: 'Arena Explosion', mood: ['festive'], brief: 'Scène massive, rouge live, énergie stade.', palette: surfacePalette('#0A0A0A', '#E11D48', '#FAFAFA'), tags: ['monument-center', 'bebas', 'neon-glow'] }),
  slotToDefinition('concert', 2, { name: 'underground_club', label: 'Underground Club', mood: ['modern', 'intimate'], brief: 'Club sombre, violet underground, basse profonde.', palette: surfacePalette('#18181B', '#A855F7', '#FAFAFA'), tags: ['neo-terminal', 'neon-grid', 'circuit'] }),
  slotToDefinition('concert', 3, { name: 'festival_sunset', label: 'Festival Sunset', mood: ['festive'], brief: 'Couché de soleil, multicolore, foule en extase.', palette: surfacePalette('#1E1B4B', '#F59E0B', '#FFFBEB'), tags: ['prism-scatter', 'glass-prism', 'festive'] }),
  slotToDefinition('concert', 4, { name: 'acoustic_intimate', label: 'Acoustic Intimate', mood: ['intimate'], brief: 'Scène réduite, bois chaud, voix proche.', palette: surfacePalette('#1C1917', '#FB7185', '#FAFAF9'), tags: ['polaroid-stack', 'libre-baskerville', 'intimate'] }),
  slotToDefinition('concert', 5, { name: 'hip_hop_stage', label: 'Hip-Hop Stage', mood: ['modern', 'festive'], brief: 'Typo display, pourpre urbain, flow électrique.', palette: surfacePalette('#09090B', '#EAB308', '#FAFAFA'), tags: ['ticket-perforation', 'bebas', 'noir-luxe'] }),
  slotToDefinition('concert', 6, { name: 'electronic_pulse', label: 'Electronic Pulse', mood: ['modern'], brief: 'Néon cyan, grille circuit, BPM visuel.', palette: surfacePalette('#0F172A', '#22D3EE', '#F1F5F9'), tags: ['neon-grid', 'space-grotesk', 'future'] }),
  slotToDefinition('concert', 7, { name: 'jazz_noir', label: 'Jazz Noir', mood: ['elegant', 'intimate'], brief: 'Noir fumé, pourpre jazz, saxophone et velours.', palette: surfacePalette('#0C0A09', '#9D88E6', '#FAFAF9'), tags: ['gold-frame', 'playfair', 'noir-luxe'] }),
  slotToDefinition('concert', 8, { name: 'afrobeats_live', label: 'Afrobeats Live', mood: ['cultural', 'festive'], brief: 'Kente vibrant, rythmes afro, scène en feu.', palette: surfacePalette('#1A1028', '#22C55E', '#F0FDF4'), tags: ['kente-band', 'cormorant', 'royal'] }),
  slotToDefinition('concert', 9, { name: 'stadium_anthem', label: 'Stadium Anthem', mood: ['festive'], brief: 'Hymne collectif, vert pelouse, tribune debout.', palette: surfacePalette('#052E16', '#22C55E', '#F0FDF4'), tags: ['diamond-frame', 'bebas', 'monument-center'] }),
  slotToDefinition('concert', 10, { name: 'vip_backstage', label: 'VIP Backstage', mood: ['elegant', 'intimate'], brief: 'Accès coulisses, luxe discret, lumière lavande.', palette: surfacePalette('#1A1028', '#818CF8', '#EEF2FF'), tags: ['diamond-frame', 'libre-baskerville', 'luxury'] }),
]);
