/**
 * @deprecated Famille de composants "invora/" — direction artistique de
 * référence = écran Accueil, qui utilise @/components/ux/InvoraIcon.
 * N'utilisez plus ce composant dans du nouveau code ; migrez les écrans
 * existants vers ux/InvoraIcon au fil de l'eau.
 */
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

export type InvoraIonName = ComponentProps<typeof Ionicons>['name'];

/** Lucide-style icon names used in Lovable screens → Ionicons */
export const ICON: Record<string, InvoraIonName> = {
  home: 'home-outline',
  grid: 'grid-outline',
  ticket: 'ticket-outline',
  person: 'person-outline',
  plus: 'add',
  search: 'search-outline',
  bell: 'notifications-outline',
  scan: 'scan-outline',
  sparkles: 'sparkles-outline',
  send: 'send-outline',
  megaphone: 'megaphone-outline',
  radio: 'radio-outline',
  arrowUp: 'arrow-up-outline',
  chevronRight: 'chevron-forward',
  settings: 'settings-outline',
  users: 'people-outline',
  shield: 'shield-outline',
  badge: 'ribbon-outline',
  crown: 'diamond-outline',
  copy: 'copy-outline',
  mail: 'mail-outline',
  chat: 'chatbubble-outline',
  qr: 'qr-code-outline',
  share: 'share-outline',
  more: 'ellipsis-horizontal',
  check: 'checkmark',
  close: 'close',
  back: 'arrow-back',
  flash: 'flash-outline',
  activity: 'pulse-outline',
  chart: 'bar-chart-outline',
  wallet: 'wallet-outline',
  handshake: 'hand-left-outline',
  paint: 'color-palette-outline',
  history: 'time-outline',
  globe: 'globe-outline',
  user: 'person-circle-outline',
  alert: 'warning-outline',
  wifiOff: 'cloud-offline-outline',
  inbox: 'file-tray-outline',
  zap: 'flash-outline',
};

export function InvoraIon({
  name,
  size = 20,
  color = '#FAFAFA',
}: {
  name: keyof typeof ICON | InvoraIonName;
  size?: number;
  color?: string;
}) {
  const ion = (ICON[name as string] ?? name) as InvoraIonName;
  return <Ionicons name={ion} size={size} color={color} />;
}
