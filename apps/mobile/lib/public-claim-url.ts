import Constants from 'expo-constants';
import { normalizeClaimRef } from '@/lib/claim-ref';
import { readEnvValue } from '@/lib/env';
import { resolveDevHostUrl } from '@/lib/resolve-dev-host-url';

export { claimRefFromClaimUrl, normalizeClaimRef } from '@/lib/claim-ref';

const PRIVATE_HOST =
  /localhost|127\.0\.0\.1|0\.0\.0\.0|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+/i;

/** Domaine facturation legacy — éviter comme fallback automatique uniquement. */
export function isDeprecatedBillingDomain(url: string): boolean {
  try {
    const host = new URL(url.startsWith('http') ? url : `https://${url}`).hostname.toLowerCase();
    return host === 'invora.app' || host === 'www.invora.app';
  } catch {
    return url.includes('invora.app');
  }
}

/** @deprecated Utiliser isDeprecatedBillingDomain — conservé pour imports existants */
export function isWrongPublicDomain(url: string): boolean {
  return isDeprecatedBillingDomain(url);
}

export function isPrivateOrDevHost(url: string): boolean {
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return true;
    return PRIVATE_HOST.test(parsed.hostname);
  } catch {
    return true;
  }
}

/** URL HTTPS publique utilisable dans WhatsApp (pas localhost / LAN). */
export function isProductionClaimHost(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) && !/^https:\/\//i.test(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (parsed.protocol !== 'https:') return false;
    if (PRIVATE_HOST.test(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

function stripClaimPath(base: string): string {
  const cleaned = base.replace(/\/$/, '');
  if (cleaned.includes('/claim.html')) return cleaned.split('?')[0]!;
  if (cleaned.includes('/i/')) return cleaned.split('/i/')[0]!;
  if (cleaned.includes('/public/claim')) return cleaned.replace(/\/public\/claim.*$/, '');
  return cleaned;
}

/** Site claim au logo officiel. L’ancien hôte Lovable reste l’aigle. */
const OFFICIAL_CLAIM_BASE = 'https://invoravenue.com';
const LEGACY_CLAIM_HOSTS = ['my-invitation-pass-main.vercel.app', 'invora-claim.vercel.app'];

function isLegacyClaimHost(url: string): boolean {
  try {
    const host = new URL(url.startsWith('http') ? url : `https://${url}`).hostname.toLowerCase();
    return LEGACY_CLAIM_HOSTS.includes(host);
  } catch {
    return LEGACY_CLAIM_HOSTS.some((host) => url.includes(host));
  }
}

function publicAppBase(): string {
  const explicit = readEnvValue('EXPO_PUBLIC_PUBLIC_CLAIM_URL').trim();
  if (explicit && !isLegacyClaimHost(explicit)) {
    const resolved = resolveDevHostUrl(explicit);
    if (isProductionClaimHost(resolved) && !isLegacyClaimHost(resolved)) {
      return stripClaimPath(resolved);
    }
  }

  return OFFICIAL_CLAIM_BASE;
}

export function claimRef(eventId: string, eventSlug?: string): string {
  return eventSlug?.trim() || eventId;
}

function isDirectClaimPage(url: string): boolean {
  return url.includes('/claim.html') || url.includes('/functions/v1/claim-open');
}

/**
 * Lien partagé aux invités (WhatsApp, QR Mother Card).
 * Priorité : EXPO_PUBLIC_PUBLIC_CLAIM_URL HTTPS → claim-open (Supabase) → invora://
 * APP_URL (souvent LAN) n’est plus utilisé pour les partages WhatsApp.
 * Sur *.supabase.co le HTML GET est forcé en fichier texte — un vrai site HTTPS
 * (Lovable / domaine perso) est requis pour que WhatsApp ouvre une page.
 */
export function buildShareableClaimUrl(eventId: string, eventSlug?: string): string {
  const ref = claimRef(eventId, eventSlug);
  const base = publicAppBase();
  if (base) {
    const cleaned = base.replace(/\/$/, '');
    if (isDirectClaimPage(cleaned)) {
      return `${cleaned}?ref=${encodeURIComponent(ref)}`;
    }
    return `${cleaned}/i/${encodeURIComponent(ref)}`;
  }
  return buildMobileClaimDeepLink(eventId, eventSlug);
}

/** Deep link — ouvre l'app INVORA si installée */
export function buildMobileClaimDeepLink(eventId: string, eventSlug?: string): string {
  const ref = claimRef(eventId, eventSlug);
  const scheme =
    (typeof Constants.expoConfig?.scheme === 'string' && Constants.expoConfig.scheme) || 'invora';
  return `${scheme}://i/${encodeURIComponent(ref)}`;
}

/** Route interne Expo — parcours invité dans l'app */
export function buildInAppClaimPath(ref: string): `/i/${string}` {
  return `/i/${encodeURIComponent(normalizeClaimRef(ref))}`;
}

/** Lien WhatsApp du partenaire — page client HTTPS /r/{code}. */
export function buildShareableReferralUrl(code: string): string {
  const clean = code.trim().toUpperCase();
  const base = publicAppBase();
  if (base) {
    const cleaned = base.replace(/\/$/, '');
    if (isDirectClaimPage(cleaned)) {
      return `${cleaned}?r=${encodeURIComponent(clean)}`;
    }
    return `${cleaned}/r/${encodeURIComponent(clean)}`;
  }
  const scheme =
    (typeof Constants.expoConfig?.scheme === 'string' && Constants.expoConfig.scheme) || 'invora';
  return `${scheme}://r/${encodeURIComponent(clean)}`;
}

export function publicClaimUrlConfigHint(): string | null {
  const explicit = readEnvValue('EXPO_PUBLIC_PUBLIC_CLAIM_URL').trim();
  if (explicit && isPrivateOrDevHost(explicit)) {
    return 'URL locale détectée — vos invités ne pourront pas ouvrir le lien. Définissez EXPO_PUBLIC_PUBLIC_CLAIM_URL en HTTPS public (ex. votre déploiement Lovable).';
  }
  if (!publicAppBase()) {
    return 'Aucun hôte HTTPS de claim — WhatsApp ne pourra pas ouvrir le lien. Vérifiez EXPO_PUBLIC_SUPABASE_URL.';
  }
  return null;
}
