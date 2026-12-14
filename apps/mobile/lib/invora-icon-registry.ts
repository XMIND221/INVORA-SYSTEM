import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';
import {
  DoorCommunicateGlyph,
  DoorEventDayGlyph,
  DoorPrepareGlyph,
  KeyboardHideGlyph,
  ScanRingGlyph,
  ShareWhatsappGlyph,
} from '@/components/ux/icons/InvoraGlyphs';

/** Noms canoniques — unique source pour hub, nav, actions. */
export type InvoraIconName =
  | 'door-prepare'
  | 'door-communicate'
  | 'door-event-day'
  | 'home'
  | 'mother-cards'
  | 'acces'
  | 'compte'
  | 'create-fab'
  | 'mes-acces'
  | 'invites'
  | 'equipe'
  | 'studio'
  | 'supports'
  | 'distribution'
  | 'scanner'
  | 'stats'
  | 'activite'
  | 'billets'
  | 'wallet'
  | 'share-whatsapp'
  | 'copy-link'
  | 'scan-ring'
  | 'sparkles'
  | 'key'
  | 'cash'
  | 'mail'
  | 'person-add'
  | 'ticket'
  | 'ribbon'
  | 'paper-plane'
  | 'people'
  | 'people-circle'
  | 'qr-code'
  | 'megaphone'
  | 'card'
  | 'trending-up'
  | 'layers'
  | 'settings'
  | 'pencil'
  | 'chevron-back'
  | 'chevron-forward'
  | 'alert-circle'
  | 'time'
  | 'close'
  | 'share-social'
  | 'scan'
  | 'grid'
  | 'person'
  | 'finger-print'
  | 'notifications'
  | 'history'
  | 'compass'
  | 'person-circle'
  | 'options'
  | 'shield'
  | 'wallet-outline'
  | 'refresh-circle'
  | 'download'
  | 'logo-facebook'
  | 'logo-instagram'
  | 'logo-snapchat'
  | 'share'
  | 'construct'
  | 'flash'
  | 'checkmark-circle'
  | 'calendar'
  | 'lock-closed'
  | 'sparkles-outline'
  | 'mail-open'
  | 'diamond'
  | 'image'
  | 'bar-chart'
  | 'send'
  | 'albums'
  | 'ellipsis'
  | 'checkmark'
  | 'swap-horizontal'
  | 'arrow-forward'
  | 'search'
  | 'briefcase'
  | 'bulb'
  | 'open'
  | 'id-card'
  | 'cloud-offline'
  | 'add'
  | 'ellipsis-horizontal-circle'
  | 'chatbubble'
  | 'star'
  | 'location'
  | 'images'
  | 'camera'
  | 'arrow-forward-circle'
  | 'log-out'
  | 'document'
  | 'close-circle'
  | 'information-circle'
  | 'pulse'
  | 'heart'
  | 'musical-notes'
  | 'newspaper'
  | 'business'
  | 'log-in'
  | 'videocam'
  | 'pricetags'
  | 'cloud-upload'
  | 'checkmark-done'
  | 'hourglass'
  | 'link'
  | 'logo-tiktok'
  | 'logo-linkedin'
  | 'logo-whatsapp'
  | 'logo-google'
  | 'color-palette'
  | 'paint'
  | 'refresh'
  | 'today'
  | 'eye'
  | 'eye-off'
  | 'ellipse'
  | 'add-circle'
  | 'keyboard-hide';

type IonFallback = {
  outline: string;
  filled: string;
};

type IconDef = {
  ion: IonFallback;
  glyph?: ComponentType<SvgProps>;
};

export const INVORA_ICON_REGISTRY: Record<InvoraIconName, IconDef> = {
  'door-prepare': { ion: { outline: 'construct-outline', filled: 'construct' }, glyph: DoorPrepareGlyph },
  'door-communicate': { ion: { outline: 'megaphone-outline', filled: 'megaphone' }, glyph: DoorCommunicateGlyph },
  'door-event-day': { ion: { outline: 'flash-outline', filled: 'flash' }, glyph: DoorEventDayGlyph },
  home: { ion: { outline: 'home-outline', filled: 'home' } },
  'mother-cards': { ion: { outline: 'grid-outline', filled: 'grid' } },
  acces: { ion: { outline: 'ticket-outline', filled: 'ticket' } },
  compte: { ion: { outline: 'person-outline', filled: 'person' } },
  'create-fab': { ion: { outline: 'add-outline', filled: 'add' } },
  'mes-acces': { ion: { outline: 'key-outline', filled: 'key' } },
  invites: { ion: { outline: 'person-add-outline', filled: 'person-add' } },
  equipe: { ion: { outline: 'people-circle-outline', filled: 'people-circle' } },
  studio: { ion: { outline: 'color-palette-outline', filled: 'color-palette' } },
  supports: { ion: { outline: 'layers-outline', filled: 'layers' } },
  distribution: { ion: { outline: 'paper-plane-outline', filled: 'paper-plane' } },
  scanner: { ion: { outline: 'qr-code-outline', filled: 'qr-code' } },
  stats: { ion: { outline: 'trending-up-outline', filled: 'trending-up' } },
  activite: { ion: { outline: 'pulse-outline', filled: 'pulse' } },
  billets: { ion: { outline: 'ticket-outline', filled: 'ticket' } },
  wallet: { ion: { outline: 'wallet-outline', filled: 'wallet' } },
  'share-whatsapp': { ion: { outline: 'logo-whatsapp', filled: 'logo-whatsapp' }, glyph: ShareWhatsappGlyph },
  'copy-link': { ion: { outline: 'copy-outline', filled: 'copy' } },
  'scan-ring': { ion: { outline: 'scan-outline', filled: 'scan' }, glyph: ScanRingGlyph },
  sparkles: { ion: { outline: 'sparkles-outline', filled: 'sparkles' } },
  key: { ion: { outline: 'key-outline', filled: 'key' } },
  cash: { ion: { outline: 'cash-outline', filled: 'cash' } },
  mail: { ion: { outline: 'mail-outline', filled: 'mail' } },
  'person-add': { ion: { outline: 'person-add-outline', filled: 'person-add' } },
  ticket: { ion: { outline: 'ticket-outline', filled: 'ticket' } },
  ribbon: { ion: { outline: 'ribbon-outline', filled: 'ribbon' } },
  'paper-plane': { ion: { outline: 'paper-plane-outline', filled: 'paper-plane' } },
  people: { ion: { outline: 'people-outline', filled: 'people' } },
  'people-circle': { ion: { outline: 'people-circle-outline', filled: 'people-circle' } },
  'qr-code': { ion: { outline: 'qr-code-outline', filled: 'qr-code' } },
  megaphone: { ion: { outline: 'megaphone-outline', filled: 'megaphone' } },
  card: { ion: { outline: 'card-outline', filled: 'card' } },
  'trending-up': { ion: { outline: 'trending-up-outline', filled: 'trending-up' } },
  layers: { ion: { outline: 'layers-outline', filled: 'layers' } },
  settings: { ion: { outline: 'settings-outline', filled: 'settings' } },
  pencil: { ion: { outline: 'create-outline', filled: 'create' } },
  'chevron-back': { ion: { outline: 'chevron-back-outline', filled: 'chevron-back' } },
  'chevron-forward': { ion: { outline: 'chevron-forward-outline', filled: 'chevron-forward' } },
  'alert-circle': { ion: { outline: 'alert-circle-outline', filled: 'alert-circle' } },
  time: { ion: { outline: 'time-outline', filled: 'time' } },
  close: { ion: { outline: 'close-outline', filled: 'close' } },
  'share-social': { ion: { outline: 'share-social-outline', filled: 'share-social' } },
  scan: { ion: { outline: 'scan-outline', filled: 'scan' } },
  grid: { ion: { outline: 'grid-outline', filled: 'grid' } },
  person: { ion: { outline: 'person-outline', filled: 'person' } },
  'finger-print': { ion: { outline: 'finger-print-outline', filled: 'finger-print' } },
  notifications: { ion: { outline: 'notifications-outline', filled: 'notifications' } },
  history: { ion: { outline: 'time-outline', filled: 'time' } },
  compass: { ion: { outline: 'compass-outline', filled: 'compass' } },
  'person-circle': { ion: { outline: 'person-circle-outline', filled: 'person-circle' } },
  options: { ion: { outline: 'options-outline', filled: 'options' } },
  shield: { ion: { outline: 'shield-checkmark-outline', filled: 'shield-checkmark' } },
  'wallet-outline': { ion: { outline: 'wallet-outline', filled: 'wallet' } },
  'refresh-circle': { ion: { outline: 'refresh-circle-outline', filled: 'refresh-circle' } },
  download: { ion: { outline: 'download-outline', filled: 'download' } },
  'logo-facebook': { ion: { outline: 'logo-facebook', filled: 'logo-facebook' } },
  'logo-instagram': { ion: { outline: 'logo-instagram', filled: 'logo-instagram' } },
  'logo-snapchat': { ion: { outline: 'logo-snapchat', filled: 'logo-snapchat' } },
  share: { ion: { outline: 'share-outline', filled: 'share' } },
  construct: { ion: { outline: 'construct-outline', filled: 'construct' } },
  flash: { ion: { outline: 'flash-outline', filled: 'flash' } },
  'checkmark-circle': { ion: { outline: 'checkmark-circle-outline', filled: 'checkmark-circle' } },
  calendar: { ion: { outline: 'calendar-outline', filled: 'calendar' } },
  'lock-closed': { ion: { outline: 'lock-closed-outline', filled: 'lock-closed' } },
  'sparkles-outline': { ion: { outline: 'sparkles-outline', filled: 'sparkles' } },
  'mail-open': { ion: { outline: 'mail-open-outline', filled: 'mail-open' } },
  diamond: { ion: { outline: 'diamond-outline', filled: 'diamond' } },
  image: { ion: { outline: 'image-outline', filled: 'image' } },
  'bar-chart': { ion: { outline: 'bar-chart-outline', filled: 'bar-chart' } },
  send: { ion: { outline: 'send-outline', filled: 'send' } },
  albums: { ion: { outline: 'albums-outline', filled: 'albums' } },
  ellipsis: { ion: { outline: 'ellipsis-horizontal', filled: 'ellipsis-horizontal' } },
  checkmark: { ion: { outline: 'checkmark', filled: 'checkmark' } },
  'swap-horizontal': { ion: { outline: 'swap-horizontal', filled: 'swap-horizontal' } },
  'arrow-forward': { ion: { outline: 'arrow-forward', filled: 'arrow-forward' } },
  search: { ion: { outline: 'search-outline', filled: 'search' } },
  briefcase: { ion: { outline: 'briefcase-outline', filled: 'briefcase' } },
  bulb: { ion: { outline: 'bulb-outline', filled: 'bulb' } },
  open: { ion: { outline: 'open-outline', filled: 'open' } },
  'id-card': { ion: { outline: 'id-card-outline', filled: 'id-card' } },
  'cloud-offline': { ion: { outline: 'cloud-offline-outline', filled: 'cloud-offline' } },
  add: { ion: { outline: 'add-outline', filled: 'add' } },
  'ellipsis-horizontal-circle': { ion: { outline: 'ellipsis-horizontal-circle', filled: 'ellipsis-horizontal-circle' } },
  chatbubble: { ion: { outline: 'chatbubble-outline', filled: 'chatbubble' } },
  star: { ion: { outline: 'star-outline', filled: 'star' } },
  location: { ion: { outline: 'location-outline', filled: 'location' } },
  images: { ion: { outline: 'images-outline', filled: 'images' } },
  camera: { ion: { outline: 'camera-outline', filled: 'camera' } },
  'arrow-forward-circle': { ion: { outline: 'arrow-forward-circle-outline', filled: 'arrow-forward-circle' } },
  'log-out': { ion: { outline: 'log-out-outline', filled: 'log-out' } },
  document: { ion: { outline: 'document-outline', filled: 'document' } },
  'close-circle': { ion: { outline: 'close-circle-outline', filled: 'close-circle' } },
  'information-circle': { ion: { outline: 'information-circle-outline', filled: 'information-circle' } },
  pulse: { ion: { outline: 'pulse-outline', filled: 'pulse' } },
  heart: { ion: { outline: 'heart-outline', filled: 'heart' } },
  'musical-notes': { ion: { outline: 'musical-notes-outline', filled: 'musical-notes' } },
  newspaper: { ion: { outline: 'newspaper-outline', filled: 'newspaper' } },
  business: { ion: { outline: 'business-outline', filled: 'business' } },
  'log-in': { ion: { outline: 'log-in-outline', filled: 'log-in' } },
  videocam: { ion: { outline: 'videocam-outline', filled: 'videocam' } },
  pricetags: { ion: { outline: 'pricetags-outline', filled: 'pricetags' } },
  'cloud-upload': { ion: { outline: 'cloud-upload-outline', filled: 'cloud-upload' } },
  'checkmark-done': { ion: { outline: 'checkmark-done-outline', filled: 'checkmark-done' } },
  hourglass: { ion: { outline: 'hourglass-outline', filled: 'hourglass' } },
  link: { ion: { outline: 'link-outline', filled: 'link' } },
  'logo-tiktok': { ion: { outline: 'logo-tiktok', filled: 'logo-tiktok' } },
  'logo-linkedin': { ion: { outline: 'logo-linkedin', filled: 'logo-linkedin' } },
  'logo-whatsapp': { ion: { outline: 'logo-whatsapp', filled: 'logo-whatsapp' } },
  'logo-google': { ion: { outline: 'logo-google', filled: 'logo-google' } },
  'color-palette': { ion: { outline: 'color-palette-outline', filled: 'color-palette' } },
  paint: { ion: { outline: 'brush-outline', filled: 'brush' } },
  refresh: { ion: { outline: 'refresh-outline', filled: 'refresh' } },
  today: { ion: { outline: 'today-outline', filled: 'today' } },
  eye: { ion: { outline: 'eye-outline', filled: 'eye' } },
  'eye-off': { ion: { outline: 'eye-off-outline', filled: 'eye-off' } },
  ellipse: { ion: { outline: 'ellipse-outline', filled: 'ellipse' } },
  'add-circle': { ion: { outline: 'add-circle-outline', filled: 'add-circle' } },
  'keyboard-hide': {
    ion: { outline: 'keypad-outline', filled: 'keypad' },
    glyph: KeyboardHideGlyph,
  },
};

/** Map hub section id → icône INVORA */
export const HUB_SECTION_ICON: Record<string, InvoraIconName> = {
  overview: 'sparkles',
  'mes-acces': 'mes-acces',
  sales: 'cash',
  invitations: 'mail',
  invites: 'invites',
  tickets: 'billets',
  badges: 'ribbon',
  pass: 'distribution',
  participants: 'people',
  team: 'equipe',
  scanner: 'scanner',
  partners: 'megaphone',
  revenue: 'card',
  stats: 'stats',
  communication: 'studio',
  supports: 'supports',
  settings: 'pencil',
  'plan-de-salle': 'grid',
};

export function ionNameForIcon(name: InvoraIconName, variant: 'duotone' | 'filled'): string {
  const def = INVORA_ICON_REGISTRY[name] ?? INVORA_ICON_REGISTRY['sparkles'];
  return variant === 'filled' ? def.ion.filled : def.ion.outline;
}
