import { randomToken, randomUUID } from '@/lib/random-id';
import { whatsAppPhoneDigits } from '@/lib/whatsapp-phone';

export type InviterGuestInput = {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  accessTypeCode: string;
};

export type InviterGuestRow = {
  id: string;
  eventId: string;
  firstName: string;
  lastName: string;
  guestName: string;
  phone: string;
  email: string | null;
  accessTypeCode: string;
  token: string;
  uniqueCode: string;
  status: string;
};

function encodeBase64(value: string): string {
  const g = globalThis as { btoa?: (s: string) => string };
  if (g.btoa) return g.btoa(value);
  const table = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let output = '';
  const bytes: number[] = [];
  for (let i = 0; i < value.length; i += 1) {
    bytes.push(value.charCodeAt(i));
  }
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i] ?? 0;
    const b = bytes[i + 1] ?? 0;
    const c = bytes[i + 2] ?? 0;
    const triplet = (a << 16) | (b << 8) | c;
    output +=
      table[(triplet >> 18) & 63] +
      table[(triplet >> 12) & 63] +
      (i + 1 < bytes.length ? table[(triplet >> 6) & 63] : '=') +
      (i + 2 < bytes.length ? table[triplet & 63] : '=');
  }
  return output;
}

export function validateGuestInput(input: InviterGuestInput): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!input.firstName?.trim()) errors.push('Prénom requis');
  if (!input.lastName?.trim()) errors.push('Nom requis');
  const phone = input.phone?.trim() ?? '';
  const email = input.email?.trim() ?? '';
  if (!phone && !email) errors.push('WhatsApp ou email requis');
  if (email && !isGuestEmail(email)) errors.push('Email invalide');
  if (!input.accessTypeCode?.trim()) errors.push('Type d\'accès requis');
  return { valid: errors.length === 0, errors };
}

export function isGuestEmail(value: string | null | undefined): boolean {
  const email = value?.trim() ?? '';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function generateUniqueAccessCode(eventId: string): string {
  const suffix = randomUUID().split('-')[0]!.toUpperCase();
  const short = eventId.replace(/-/g, '').slice(0, 6).toUpperCase();
  return `INV-${short}-${suffix}`;
}

export function generateGuestToken(): string {
  return randomToken();
}

export function buildGuestQrPayload(eventId: string, guestId: string, token: string): string {
  const payload = JSON.stringify({
    v: 1,
    type: 'invitation',
    eventId,
    referenceId: guestId,
    token,
    issuedAt: new Date().toISOString(),
  });
  return encodeBase64(payload);
}

export function normalizePhone(phone: string): string {
  const digits = whatsAppPhoneDigits(phone);
  if (!digits) return phone.replace(/\s+/g, '').trim();
  return `+${digits}`;
}
