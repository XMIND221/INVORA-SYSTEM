export type EventMotif =
  | 'rings'
  | 'diamond'
  | 'feet'
  | 'dove'
  | 'cap'
  | 'cake'
  | 'conference'
  | 'crown'
  | 'glass'
  | 'music'
  | 'ticket'
  | 'star'
  | 'crescent'
  | 'dome'
  | 'handshake'
  | 'bow'
  | 'trophy'
  | 'columns'
  | 'laurel';

function blob(...parts: Array<string | null | undefined>): string {
  return parts
    .filter(Boolean)
    .join(' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Motif de la bibliothèque, choisi selon le type d’événement. */
export function motifForEvent(
  slug?: string | null,
  label?: string | null,
  title?: string | null,
): EventMotif {
  const text = blob(slug, label, title);
  const has = (...words: string[]) => words.some((word) => text.includes(word));

  if (has('fianc')) return 'diamond';
  if (has('naiss', 'bebe', 'baby')) return 'feet';
  if (has('baptem')) return 'dove';
  if (has('diplom')) return 'cap';
  if (has('anniversaire', 'birthday')) return 'cake';
  if (has('ramadan', 'iftar')) return 'crescent';
  if (has('tabaski', 'korite')) return 'dome';
  if (has('cocktail')) return 'glass';
  if (has('concert', 'festival', 'showcase')) return 'music';
  if (has('spectacle', 'projection', 'billet')) return 'ticket';
  if (has('soiree')) return 'star';
  if (has('gala')) return 'crown';
  if (has('conference', 'seminaire', 'formation')) return 'conference';
  if (has('network', 'entreprise', 'lancement', 'rencontre')) return 'handshake';
  if (has('inaugur')) return 'bow';
  if (has('sport', 'trophee', 'prix', 'podium')) return 'trophy';
  if (has('ceremonie', 'officiel', 'exposition', 'foire')) return 'columns';
  if (has('mariage', 'noces', 'wedding')) return 'rings';
  return 'laurel';
}

export type EventAccessCardArt =
  | 'mariage'
  | 'bapteme'
  | 'anniversaire'
  | 'baby-shower'
  | 'communion'
  | 'ceremonie-religieuse'
  | 'rencontre-communautaire'
  | 'business-professionnel'
  | 'seminaire'
  | 'conference-professionnelle'
  | 'reunion-vip'
  | 'assemblee-generale'
  | 'networking'
  | 'journee-culturelle'
  | 'concours'
  | 'remise-prix'
  | 'forum-etudiant'
  | 'soutenance'
  | 'portes-ouvertes'
  | 'conference-universitaire'
  | 'gala-prive'
  | 'diner-prive'
  | 'soiree-vip'
  | 'reception-privee'
  | 'cocktail-prive'
  | 'rencontre-exclusive'
  | 'ong'
  | 'association'
  | 'evenement-caritatif'
  | 'rencontre-quartier'
  | 'reunion-membres'
  | 'cooperative'
  | 'ceremonie-traditionnelle'
  | 'soiree-culturelle'
  | 'evenement-culturel'
  | 'ceremonie-officielle'
  | 'inauguration'
  | 'rencontre-diplomatique'
  | 'reunion-administrative'
  | 'forum-institutionnel';

const ACCESS_ART_PHRASES: [EventAccessCardArt, string][] = [
  ['baby-shower', 'baby'],
  ['communion', 'communion'],
  ['ceremonie-religieuse', 'ceremonie religieuse'],
  ['ceremonie-traditionnelle', 'ceremonie traditionnelle'],
  ['ceremonie-officielle', 'ceremonie officielle'],
  ['rencontre-communautaire', 'rencontre communautaire'],
  ['rencontre-quartier', 'rencontre de quartier'],
  ['rencontre-exclusive', 'rencontre exclusive'],
  ['rencontre-diplomatique', 'rencontre diplomatique'],
  ['business-professionnel', 'business professionnel'],
  ['conference-professionnelle', 'conference professionnelle'],
  ['conference-universitaire', 'conference universitaire'],
  ['forum-institutionnel', 'forum institutionnel'],
  ['forum-etudiant', 'forum etudiant'],
  ['seminaire', 'seminaire'],
  ['reunion-vip', 'reunion vip'],
  ['reunion-membres', 'reunion de membres'],
  ['reunion-administrative', 'reunion administrative'],
  ['assemblee-generale', 'assemblee generale'],
  ['networking', 'networking'],
  ['journee-culturelle', 'culturelle scolaire'],
  ['concours', 'concours'],
  ['remise-prix', 'remise de prix'],
  ['soutenance', 'soutenance'],
  ['portes-ouvertes', 'portes ouverte'],
  ['gala-prive', 'gala prive'],
  ['diner-prive', 'diner prive'],
  ['soiree-vip', 'soiree vip'],
  ['soiree-culturelle', 'soiree culturelle'],
  ['reception-privee', 'reception privee'],
  ['cocktail-prive', 'cocktail prive'],
  ['evenement-caritatif', 'caritatif'],
  ['evenement-culturel', 'evenement culturel'],
  ['cooperative', 'cooperative'],
  ['inauguration', 'inauguration'],
  ['association', 'reunion associative'],
  ['mariage', 'mariage'],
  ['bapteme', 'baptem'],
  ['anniversaire', 'anniversaire'],
];

function matchAccessArt(text: string): EventAccessCardArt | null {
  if (/(^| )ong($| )/.test(text)) return 'ong';
  if (/(^| )association($| )/.test(text)) return 'association';
  for (const [art, phrase] of ACCESS_ART_PHRASES) {
    if (text.includes(phrase)) return art;
  }
  return null;
}

/** Élément de coin de la carte d’accès. Le libellé tranche quand plusieurs types partagent un slug. */
export function eventAccessCardArt(
  slug?: string | null,
  label?: string | null,
  title?: string | null,
): EventAccessCardArt | null {
  const kind = blob(label);
  if (kind) return matchAccessArt(kind);
  const named = matchAccessArt(blob(title));
  if (named) return named;
  const key = blob(slug);
  if (key === 'seminaire') return 'seminaire';
  if (key === 'networking') return 'networking';
  if (key === 'mariage') return 'mariage';
  if (key.includes('baptem')) return 'bapteme';
  if (key === 'diner_prive' || key === 'diner-prive') return 'diner-prive';
  if (key === 'lancement') return 'inauguration';
  return null;
}
