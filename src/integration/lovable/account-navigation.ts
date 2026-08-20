import { Calendar, Home, Plus, Settings, Wallet, type LucideIcon } from 'lucide-react';
import { LOVABLE_ROUTES } from '@/lib/constants';

export interface AccountNavTab {
  to: string;
  label: string;
  icon: LucideIcon;
  primary?: boolean;
  /** Masqué si non connecté (géré par BottomNav). */
  requiresAuth?: boolean;
}

/** Navigation compte unique — Phase 12B. */
export const ACCOUNT_NAV: AccountNavTab[] = [
  { to: LOVABLE_ROUTES.accueil, label: 'Accueil', icon: Home },
  { to: LOVABLE_ROUTES.evenements, label: 'Expériences', icon: Calendar },
  { to: LOVABLE_ROUTES.wallet, label: 'Wallet', icon: Wallet, requiresAuth: true },
  { to: LOVABLE_ROUTES.creer, label: 'Créer', icon: Plus, primary: true },
  { to: LOVABLE_ROUTES.parametres, label: 'Paramètres', icon: Settings },
];

const EXPERIENCE_PREFIX = LOVABLE_ROUTES.evenements;
const EXPERIENCES_ALIAS = LOVABLE_ROUTES.experiences;
const WALLET_PREFIXES = [LOVABLE_ROUTES.wallet, LOVABLE_ROUTES.acces];
const COLLAB_PREFIX = LOVABLE_ROUTES.collaborations;

/** Chemins accessibles à tout utilisateur authentifié (modèle compte). */
const ACCOUNT_PATHS = [
  LOVABLE_ROUTES.accueil,
  LOVABLE_ROUTES.evenements,
  LOVABLE_ROUTES.experiences,
  LOVABLE_ROUTES.creer,
  LOVABLE_ROUTES.wallet,
  LOVABLE_ROUTES.acces,
  LOVABLE_ROUTES.parametres,
  LOVABLE_ROUTES.finance,
  LOVABLE_ROUTES.credits,
  LOVABLE_ROUTES.collaborations,
] as const;

export function isAccountPath(pathname: string): boolean {
  if (pathname.startsWith(`${EXPERIENCE_PREFIX}/`) || pathname.startsWith(`${EXPERIENCES_ALIAS}/`)) {
    return true;
  }
  if (pathname.startsWith(COLLAB_PREFIX)) return true;
  if (WALLET_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return true;
  if (pathname.startsWith(`${LOVABLE_ROUTES.finance}/`)) return true;
  return ACCOUNT_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}?`));
}

export function extractExperienceId(pathname: string): string | null {
  const m =
    pathname.match(new RegExp(`^${EXPERIENCE_PREFIX}/([^/]+)`)) ??
    pathname.match(new RegExp(`^${EXPERIENCES_ALIAS}/([^/]+)`));
  return m?.[1] ?? null;
}

export function isPublicAppPath(pathname: string): boolean {
  return (
    pathname.startsWith('/invite/') ||
    pathname.startsWith('/billetterie/') ||
    pathname.startsWith('/ticket/') ||
    pathname.startsWith('/checkout/') ||
    pathname.startsWith('/paiement/') ||
    pathname.startsWith('/p/') ||
    pathname.startsWith(LOVABLE_ROUTES.decouvrir)
  );
}
