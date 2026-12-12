export type AdminSpaceId =
  | 'pilotage'
  | 'comptes'
  | 'activite'
  | 'finance'
  | 'partenaires'
  | 'support'
  | 'systeme';

export type AdminGo = (space: AdminSpaceId, view: string) => void;
