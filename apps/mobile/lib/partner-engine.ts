import { env } from '@/lib/env';

export function buildPartnerSharePath(partnerCode: string, eventId: string): string {
  return `/p/${partnerCode}/${eventId}`;
}

export function buildPartnerShareLink(partnerCode: string, eventId: string): string {
  const base = env.appUrl.replace(/\/$/, '');
  return `${base}${buildPartnerSharePath(partnerCode, eventId)}`;
}

export function buildPartnerCodeLink(partnerCode: string): string {
  const base = env.appUrl.replace(/\/$/, '');
  return `${base}/p/${partnerCode}`;
}

export function buildCampaignCode(partnerCode: string, eventId: string): string {
  return `${partnerCode}-${eventId.replace(/-/g, '').slice(0, 8)}`.toUpperCase();
}
