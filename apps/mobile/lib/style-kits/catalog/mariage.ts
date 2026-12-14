import { buildCategoryStyleKits } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';

const DEFS = [
  slotToDefinition('mariage', 1, {
    name: 'ceremonie_classique',
    label: 'Cérémonie Classique',
    mood: ['elegant'],
    brief: 'Or discret, serif majestueux, cadre laurier — intemporel et solennel.',
    palette: surfacePalette('#0C0A09', '#9D88E6', '#FAFAF9'),
    tags: ['gold-frame', 'playfair', 'monument-center'],
  }),
  slotToDefinition('mariage', 2, {
    name: 'garden_romance',
    label: 'Garden Romance',
    mood: ['intimate', 'elegant'],
    brief: 'Floral doux, script romantique, lumière jardin au crépuscule.',
    palette: surfacePalette('#F8F6F0', '#8A79B2', '#1A1A1A'),
    tags: ['floral-frame', 'dancing-script', 'editorial-asymmetric'],
  }),
  slotToDefinition('mariage', 3, {
    name: 'modern_i_do',
    label: 'Modern I Do',
    mood: ['modern'],
    brief: 'Grille suisse, espace blanc, typographie sans-serif nette.',
    palette: surfacePalette('#FAFAFA', '#171717', '#171717'),
    tags: ['swiss-grid', 'space-grotesk', 'hairline'],
  }),
  slotToDefinition('mariage', 4, {
    name: 'african_heritage',
    label: 'African Heritage',
    mood: ['cultural', 'elegant'],
    brief: 'Bandes kente, pourpre chaud, fierté culturelle célébrée.',
    palette: surfacePalette('#1A1028', '#E11D48', '#FFFFFF'),
    tags: ['kente-band', 'cormorant', 'editorial-asymmetric'],
  }),
  slotToDefinition('mariage', 5, {
    name: 'black_tie',
    label: 'Black Tie',
    mood: ['elegant'],
    brief: 'Noir profond, diamant améthyste, gala nocturne ultra-premium.',
    palette: surfacePalette('#09090B', '#EAB308', '#FAFAFA'),
    tags: ['diamond-frame', 'noir-luxe', 'libre-baskerville'],
  }),
  slotToDefinition('mariage', 6, {
    name: 'bohemian_sunset',
    label: 'Bohemian Sunset',
    mood: ['intimate', 'festive'],
    brief: 'Néon doux, grain cinéma, énergie festival intime.',
    palette: surfacePalette('#1E1B4B', '#F59E0B', '#FFFBEB'),
    tags: ['neon-grid', 'bebas', 'neo-terminal'],
  }),
  slotToDefinition('mariage', 7, {
    name: 'royal_court',
    label: 'Royal Court',
    mood: ['elegant', 'cultural'],
    brief: 'Cour royale, script calligraphique, cadre floral pourpre.',
    palette: surfacePalette('#1A1028', '#F59E0B', '#FFFBEB'),
    tags: ['floral-frame', 'dancing-script', 'gold-frame'],
  }),
  slotToDefinition('mariage', 8, {
    name: 'coastal_elegance',
    label: 'Coastal Elegance',
    mood: ['elegant', 'modern'],
    brief: 'Bleu cristal, prisme verre, horizon marin raffiné.',
    palette: surfacePalette('#0F172A', '#38BDF8', '#F8FAFC'),
    tags: ['prism-scatter', 'glass-prism', 'cormorant'],
  }),
  slotToDefinition('mariage', 9, {
    name: 'intimate_vows',
    label: 'Intimate Vows',
    mood: ['intimate'],
    brief: 'Polaroid, serif chaleureux, promesses en petit comité.',
    palette: surfacePalette('#1C1917', '#FB7185', '#FAFAF9'),
    tags: ['polaroid-stack', 'libre-baskerville', 'swiss-grid'],
  }),
  slotToDefinition('mariage', 10, {
    name: 'contemporary_love',
    label: 'Contemporary Love',
    mood: ['modern', 'festive'],
    brief: 'Typo display bold, perforation ticket, amour contemporain.',
    palette: surfacePalette('#18181B', '#A855F7', '#FAFAFA'),
    tags: ['ticket-perforation', 'bebas', 'noir-luxe'],
  }),
];

export const MARIAGE_STYLE_KITS = buildCategoryStyleKits('mariage', DEFS);
