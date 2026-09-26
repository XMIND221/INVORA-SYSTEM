import { parseAuthIdentifier } from '@/services/passwordless-auth.service';

export type ImportedGuestRow = {
  firstName: string;
  lastName: string;
  phone: string;
};

/** WhatsApp SN : +221 7X… ou 9 chiffres locaux (77 123 45 67). */
export function normalizeImportedGuestPhone(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const digits = trimmed.replace(/\D/g, '');
  if (digits.startsWith('221') && digits.length === 12 && /^2217[0-8]/.test(digits)) {
    return `+${digits}`;
  }
  if (digits.length === 9 && /^7[0-8]/.test(digits)) {
    return `+221${digits}`;
  }
  const parsed = parseAuthIdentifier(trimmed);
  if (parsed?.kind === 'phone') return parsed.identifier;
  return null;
}

/** Une ligne : « Fatou Diop, +221 77 123 45 67 » ou « Fatou;771234567 ». */
export function parseGuestListText(raw: string): ImportedGuestRow[] {
  const rows: ImportedGuestRow[] = [];
  const seen = new Set<string>();

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const parts = trimmed.split(/[,;\t]/).map((p) => p.trim()).filter(Boolean);
    if (parts.length === 0) continue;

    let phone: string | null = null;
    let nameParts = parts;
    const last = parts[parts.length - 1] ?? '';
    const lastPhone = normalizeImportedGuestPhone(last);
    if (lastPhone) {
      phone = lastPhone;
      nameParts = parts.slice(0, -1);
    } else {
      phone = normalizeImportedGuestPhone(trimmed.replace(/^[^\d+]+/, ''));
      if (phone) {
        nameParts = [trimmed.replace(/[\d+\s().-]+$/, '').trim()].filter(Boolean);
      }
    }

    if (!phone) continue;

    const full = nameParts.join(' ').trim() || 'Invité';
    const bits = full.split(/\s+/);
    const firstName = bits[0] ?? 'Invité';
    const lastName = bits.slice(1).join(' ');
    if (seen.has(phone)) continue;
    seen.add(phone);
    rows.push({ firstName, lastName, phone });
  }

  return rows;
}
