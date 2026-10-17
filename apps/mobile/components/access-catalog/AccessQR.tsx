import { InvoraCircularQR } from '@/components/access-catalog/qr/InvoraCircularQR';

const PREVIEW_QR = 'INVORA:PREVIEW';

/** QR circulaire officiel (pack 19). Token tel quel, sans transformation. */
export function AccessQR({ value, size }: { value?: string; size: number }) {
  const token = value?.trim() || PREVIEW_QR;
  return <InvoraCircularQR value={token} size={size} paper={null} />;
}
