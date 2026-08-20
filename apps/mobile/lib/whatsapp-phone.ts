/** Chiffres wa.me — indicatif, sans + ni 00. SN local (7x/3x) → 221. */
export function whatsAppPhoneDigits(phone: string): string | null {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.length < 8) return null;

  if (digits.length === 9 && /^[73]\d{8}$/.test(digits)) {
    return `221${digits}`;
  }
  if (digits.length === 10 && /^0[73]\d{8}$/.test(digits)) {
    return `221${digits.slice(1)}`;
  }
  return digits;
}

export function guestFirstName(displayName: string, firstName?: string | null): string {
  const fromField = firstName?.trim();
  if (fromField) return fromField.split(/\s+/)[0]!;
  const fromDisplay = displayName.trim().split(/\s+/)[0];
  return fromDisplay || 'invité';
}
