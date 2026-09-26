import { Linking, Platform } from 'react-native';
import { isProductionClaimHost } from '@/lib/public-claim-url';
import { whatsAppPhoneDigits } from '@/lib/whatsapp-phone';

export { guestFirstName, whatsAppPhoneDigits } from '@/lib/whatsapp-phone';

const URL_IN_TEXT = /https?:\/\/[^\s<>"']+/gi;
const PRIVATE_HOST =
  /localhost|127\.0\.0\.1|0\.0\.0\.0|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+/i;

/** WhatsApp ne rend cliquables que les URLs https publiques (pas invora:// ni IP locale). */
export function isWhatsAppLinkSafe(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) && !/^https:\/\//i.test(trimmed)) {
    return false;
  }
  return isProductionClaimHost(trimmed);
}

export function extractUrlsFromMessage(message: string): string[] {
  return [...message.matchAll(URL_IN_TEXT)].map((m) => m[0]!.replace(/[.,;:!?)]+$/, ''));
}

/** Ligne vide avant l'URL — meilleure détection automatique WhatsApp. */
export function formatMessageForWhatsApp(message: string): string {
  const lines = message.split('\n');
  const out: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const next = lines[i + 1]?.trim() ?? '';
    const isUrlLine = /^https?:\/\//i.test(line.trim());

    if (!isUrlLine && next && /^https?:\/\//i.test(next) && out[out.length - 1] !== '') {
      out.push(line);
      out.push('');
      continue;
    }

    out.push(line);
  }

  return out.join('\n').trim();
}

export async function openWhatsAppWithMessage(message: string): Promise<boolean> {
  const body = formatMessageForWhatsApp(message);
  const encoded = encodeURIComponent(body);

  if (Platform.OS === 'web') {
    const web = `https://wa.me/?text=${encoded}`;
    window.open(web, '_blank', 'noopener,noreferrer');
    return true;
  }

  const deepLink = `whatsapp://send?text=${encoded}`;
  if (await Linking.canOpenURL(deepLink)) {
    await Linking.openURL(deepLink);
    return true;
  }

  const fallback = `https://wa.me/?text=${encoded}`;
  if (await Linking.canOpenURL(fallback)) {
    await Linking.openURL(fallback);
    return true;
  }

  return false;
}

/** Ouvre le chat WhatsApp d’un numéro, message prérempli — sans image. */
export async function openWhatsAppToPhone(phone: string, message: string): Promise<boolean> {
  const digits = whatsAppPhoneDigits(phone);
  if (!digits) return false;

  const body = formatMessageForWhatsApp(message);
  const encoded = encodeURIComponent(body);

  if (Platform.OS === 'web') {
    window.open(`https://wa.me/${digits}?text=${encoded}`, '_blank', 'noopener,noreferrer');
    return true;
  }

  const deepLink = `whatsapp://send?phone=${digits}&text=${encoded}`;
  if (await Linking.canOpenURL(deepLink)) {
    await Linking.openURL(deepLink);
    return true;
  }

  const https = `https://wa.me/${digits}?text=${encoded}`;
  if (await Linking.canOpenURL(https)) {
    await Linking.openURL(https);
    return true;
  }

  return false;
}

export function whatsAppLinkConfigWarning(claimUrl: string): string | null {
  if (isWhatsAppLinkSafe(claimUrl) && !claimUrl.includes('/functions/v1/claim-open')) return null;
  if (/^invora:\/\//i.test(claimUrl)) {
    return 'Le lien utilise invora:// — non cliquable sur WhatsApp. Configurez EXPO_PUBLIC_PUBLIC_CLAIM_URL en HTTPS public (page /i/…).';
  }
  if (claimUrl.includes('/functions/v1/claim-open')) {
    return 'Le lien Supabase n’ouvre pas une page dans WhatsApp. Configurez EXPO_PUBLIC_PUBLIC_CLAIM_URL (HTTPS public /i/…).';
  }
  if (/^http:\/\//i.test(claimUrl) || PRIVATE_HOST.test(claimUrl)) {
    return 'Lien HTTP ou réseau local — non cliquable pour vos invités. Utilisez une URL HTTPS publique.';
  }
  return 'URL de réclamation non adaptée à WhatsApp. Configurez EXPO_PUBLIC_PUBLIC_CLAIM_URL en HTTPS.';
}

/** Bloque l’envoi tant que le lien n’est pas une page HTTPS publique. */
export function whatsAppClaimBlockReason(claimUrl: string): string | null {
  return whatsAppLinkConfigWarning(claimUrl);
}
