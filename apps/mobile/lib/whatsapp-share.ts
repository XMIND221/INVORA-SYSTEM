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

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** Ouvre WhatsApp. Le lien https n’est utilisé que si l’application n’est pas là — sinon Chrome s’ouvre. */
async function openWhatsAppApp(appUrl: string, webUrl: string): Promise<boolean> {
  try {
    const can = await withTimeout(Linking.canOpenURL(appUrl), 800).catch(() => false);
    if (can) {
      await withTimeout(Linking.openURL(appUrl), 2500);
      return true;
    }
  } catch {
    /* fallback web */
  }
  try {
    await withTimeout(Linking.openURL(webUrl), 2500);
    return true;
  } catch {
    return false;
  }
}

export async function openWhatsAppWithMessage(message: string): Promise<boolean> {
  const body = formatMessageForWhatsApp(message);
  const encoded = encodeURIComponent(body);

  if (Platform.OS === 'web') {
    window.open(`https://wa.me/?text=${encoded}`, '_blank', 'noopener,noreferrer');
    return true;
  }

  return openWhatsAppApp(`whatsapp://send?text=${encoded}`, `https://wa.me/?text=${encoded}`);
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

  return openWhatsAppApp(
    `whatsapp://send?phone=${digits}&text=${encoded}`,
    `https://wa.me/${digits}?text=${encoded}`,
  );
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
