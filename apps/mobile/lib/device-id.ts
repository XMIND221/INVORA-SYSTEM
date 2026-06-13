import { getSecureItem, setSecureItem } from '@/lib/secure-storage';

const DEVICE_KEY = 'invora_device_id';
const LEGACY_SCANNER_KEY = 'invora_scanner_device_id';

function createDeviceId(): string {
  return `mobile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Identifiant stable de l'appareil (guest access, scanner, auth). */
export async function getDeviceId(): Promise<string> {
  let id = await getSecureItem(DEVICE_KEY);
  if (!id) {
    id = await getSecureItem(LEGACY_SCANNER_KEY);
    if (!id) id = createDeviceId();
    await setSecureItem(DEVICE_KEY, id);
    await setSecureItem(LEGACY_SCANNER_KEY, id);
  }
  return id;
}

export async function getScannerDeviceId(): Promise<string> {
  return getDeviceId();
}
