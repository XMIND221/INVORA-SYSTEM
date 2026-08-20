import { normalizePhone } from '@/lib/inviter-engine';

export type DeviceContact = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
};

type ContactsModule = {
  Fields: { PhoneNumbers: string; Emails: string; FirstName: string; LastName: string; Name: string };
  SortTypes?: { FirstName?: string };
  requestPermissionsAsync: () => Promise<{ status: string }>;
  getContactsAsync: (opts: Record<string, unknown>) => Promise<{ data: DeviceContactRaw[] }>;
  presentContactPickerAsync?: () => Promise<DeviceContactRaw | null>;
};

type DeviceContactRaw = {
  id?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  phoneNumbers?: Array<{ number?: string; label?: string }>;
  emails?: Array<{ email?: string }>;
};

function splitName(raw: DeviceContactRaw): { firstName: string; lastName: string } {
  const first = raw.firstName?.trim() ?? '';
  const last = raw.lastName?.trim() ?? '';
  if (first && last) return { firstName: first, lastName: last };
  const full = (raw.name ?? '').trim();
  if (full) {
    const parts = full.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return { firstName: parts[0]!, lastName: parts[0]! };
    return { firstName: parts[0]!, lastName: parts.slice(1).join(' ') };
  }
  if (first) return { firstName: first, lastName: first };
  if (last) return { firstName: last, lastName: last };
  return { firstName: '', lastName: '' };
}

function pickPhone(raw: DeviceContactRaw): string {
  const numbers = raw.phoneNumbers ?? [];
  const mobile = numbers.find((n) => /mobile|iphone|cell|portable/i.test(n.label ?? ''));
  const value = (mobile ?? numbers[0])?.number?.trim() ?? '';
  return value ? normalizePhone(value) : '';
}

export function mapDeviceContact(raw: DeviceContactRaw, index = 0): DeviceContact | null {
  const { firstName, lastName } = splitName(raw);
  const phone = pickPhone(raw);
  if (!firstName || !phone) return null;
  const email = raw.emails?.find((e) => e.email?.trim())?.email?.trim();
  return {
    id: raw.id?.trim() || `contact-${index}-${phone}`,
    firstName,
    lastName: lastName || firstName,
    phone,
    email,
  };
}

async function loadContactsModule(): Promise<ContactsModule | null> {
  try {
    return (await import('expo-contacts')) as unknown as ContactsModule;
  } catch {
    return null;
  }
}

export async function loadDeviceContacts(): Promise<
  { ok: true; contacts: DeviceContact[] } | { ok: false; reason: 'denied' | 'unavailable' }
> {
  const Contacts = await loadContactsModule();
  if (!Contacts?.requestPermissionsAsync || !Contacts.getContactsAsync) {
    return { ok: false, reason: 'unavailable' };
  }

  const permission = await Contacts.requestPermissionsAsync();
  if (permission.status !== 'granted') return { ok: false, reason: 'denied' };

  const { data } = await Contacts.getContactsAsync({
    fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Emails, Contacts.Fields.FirstName, Contacts.Fields.LastName, Contacts.Fields.Name],
    sort: Contacts.SortTypes?.FirstName,
  });

  const seen = new Set<string>();
  const contacts: DeviceContact[] = [];
  (data ?? []).forEach((raw, index) => {
    const mapped = mapDeviceContact(raw, index);
    if (!mapped) return;
    const key = mapped.phone.replace(/\D/g, '');
    if (seen.has(key)) return;
    seen.add(key);
    contacts.push(mapped);
  });

  return { ok: true, contacts };
}

export async function pickOneDeviceContact(): Promise<
  | { ok: true; contact: DeviceContact }
  | {
      ok: false;
      reason: 'denied' | 'unavailable' | 'cancelled' | 'needs_list';
      contacts?: DeviceContact[];
    }
> {
  const Contacts = await loadContactsModule();
  if (Contacts?.presentContactPickerAsync) {
    try {
      const raw = await Contacts.presentContactPickerAsync();
      if (!raw) return { ok: false, reason: 'cancelled' };
      const mapped = mapDeviceContact(raw);
      if (!mapped) return { ok: false, reason: 'unavailable' };
      return { ok: true, contact: mapped };
    } catch {
      /* repli liste */
    }
  }

  const list = await loadDeviceContacts();
  if (!list.ok) return list;
  if (list.contacts.length === 0) return { ok: false, reason: 'unavailable' };
  if (list.contacts.length === 1) {
    return { ok: true, contact: list.contacts[0]! };
  }
  return { ok: false, reason: 'needs_list', contacts: list.contacts };
}
