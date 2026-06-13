/** Centre Accès — libellés et filtres produit (Phase 8.96) */

import type { WalletFilterKey } from '@/lib/wallet-engine';

export const ACCESS_CENTER_INTRO =
  'Billets, invitations et passes digitaux que vous possédez — distinct de vos Mother Cards organisateur.';

export const ACCESS_CENTER_FILTERS: { key: WalletFilterKey; label: string }[] = [
  { key: 'all', label: 'Tous' },
  { key: 'invitation', label: 'Invitations' },
  { key: 'ticket', label: 'Billets' },
  { key: 'active', label: 'Passes actifs' },
  { key: 'upcoming', label: 'À venir' },
  { key: 'today', label: "Aujourd'hui" },
  { key: 'used', label: 'Utilisés' },
  { key: 'expired', label: 'Expirés' },
];

export const ACCESS_QUICK_ACTIONS = [
  { id: 'code', label: 'Entrer un code', route: '/public/access' as const },
  { id: 'history', label: 'Historique', route: '/(tabs)/wallet/history' as const },
] as const;
