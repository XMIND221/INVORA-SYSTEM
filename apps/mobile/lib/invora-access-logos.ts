import type { ImageSourcePropType } from 'react-native';
import type { PassType } from '@/lib/access-identity/types';

/**
 * Logos chrome officiels par type d’accès — pack `invora-logos-access-mothercards`.
 * Requires Metro **statiques** uniquement.
 */
export type AccessChromeLogoSet = {
  complet: ImageSourcePropType;
  symbole: ImageSourcePropType;
};

export const ACCESS_CHROME_LOGOS: Record<PassType, AccessChromeLogoSet> = {
  invite: {
    complet: require('@/assets/brand/access/invite/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/invite/invora-symbole-chrome.png'),
  },
  famille: {
    complet: require('@/assets/brand/access/famille/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/famille/invora-symbole-chrome.png'),
  },
  vip: {
    complet: require('@/assets/brand/access/vip/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/vip/invora-symbole-chrome.png'),
  },
  vvip: {
    complet: require('@/assets/brand/access/vvip/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/vvip/invora-symbole-chrome.png'),
  },
  participant: {
    complet: require('@/assets/brand/access/participant/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/participant/invora-symbole-chrome.png'),
  },
  presse: {
    complet: require('@/assets/brand/access/presse/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/presse/invora-symbole-chrome.png'),
  },
  photographe: {
    complet: require('@/assets/brand/access/photographe/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/photographe/invora-symbole-chrome.png'),
  },
  videaste: {
    complet: require('@/assets/brand/access/videaste/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/videaste/invora-symbole-chrome.png'),
  },
  staff: {
    complet: require('@/assets/brand/access/staff/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/staff/invora-symbole-chrome.png'),
  },
  organisation: {
    complet: require('@/assets/brand/access/organisation/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/organisation/invora-symbole-chrome.png'),
  },
  scanner: {
    complet: require('@/assets/brand/access/scanner/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/scanner/invora-symbole-chrome.png'),
  },
  securite: {
    complet: require('@/assets/brand/access/securite/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/securite/invora-symbole-chrome.png'),
  },
  benevole: {
    complet: require('@/assets/brand/access/benevole/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/benevole/invora-symbole-chrome.png'),
  },
  technique: {
    complet: require('@/assets/brand/access/technique/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/technique/invora-symbole-chrome.png'),
  },
  sponsor: {
    complet: require('@/assets/brand/access/sponsor/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/sponsor/invora-symbole-chrome.png'),
  },
  partenaire: {
    complet: require('@/assets/brand/access/partenaire/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/partenaire/invora-symbole-chrome.png'),
  },
  conferencier: {
    complet: require('@/assets/brand/access/conferencier/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/conferencier/invora-symbole-chrome.png'),
  },
  formateur: {
    complet: require('@/assets/brand/access/formateur/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/formateur/invora-symbole-chrome.png'),
  },
  jury: {
    complet: require('@/assets/brand/access/jury/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/jury/invora-symbole-chrome.png'),
  },
  autorite: {
    complet: require('@/assets/brand/access/autorite/invora-logo-complet-chrome.png'),
    symbole: require('@/assets/brand/access/autorite/invora-symbole-chrome.png'),
  },
};

export function accessChromeLogo(type: PassType): AccessChromeLogoSet {
  return ACCESS_CHROME_LOGOS[type] ?? ACCESS_CHROME_LOGOS.invite;
}
