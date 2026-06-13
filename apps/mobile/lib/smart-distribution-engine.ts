import type { SupportKind } from '@/lib/support-formats';
import type { DistributionChannel } from '@/types/event-os';

export type DistributionInput = {
  eventId: string;
  title: string;
  slug?: string;
  categoryLabel?: string;
  universe: 'inviter' | 'vendre';
  recommendedSupports?: SupportKind[];
};

const BASE_CHANNELS: Omit<DistributionChannel, 'recommendedSupport'>[] = [
  { id: 'whatsapp', label: 'WhatsApp', icon: 'logo-whatsapp', description: 'Statut & groupes — conversion rapide', action: 'share' },
  { id: 'instagram', label: 'Instagram', icon: 'logo-instagram', description: 'Story + Post recommandés', action: 'share' },
  { id: 'facebook', label: 'Facebook', icon: 'logo-facebook', description: 'Cover + événement public', action: 'share' },
  { id: 'tiktok', label: 'TikTok', icon: 'logo-tiktok', description: 'Vidéo & lien en bio', action: 'share' },
  { id: 'email', label: 'Email', icon: 'mail-outline', description: 'Invitations personnalisées', action: 'email' },
  { id: 'qr', label: 'QR public', icon: 'qr-code-outline', description: 'Affichage terrain & print', action: 'qr' },
  { id: 'link', label: 'Lien public', icon: 'link-outline', description: 'Page événement partageable', action: 'copy' },
];

const SUPPORT_BY_CHANNEL: Record<string, SupportKind> = {
  whatsapp: 'whatsapp',
  instagram: 'story',
  facebook: 'facebook',
  tiktok: 'story',
  email: 'invitation',
  qr: 'qr',
  link: 'digital',
};

export function buildDistributionPlan(input: DistributionInput): DistributionChannel[] {
  const publicUrl = `https://invora.app/e/${input.slug ?? input.eventId}`;

  return BASE_CHANNELS.map((ch) => ({
    ...ch,
    recommendedSupport: SUPPORT_BY_CHANNEL[ch.id] ?? 'affiche',
    description:
      ch.id === 'link'
        ? `Lien : ${publicUrl}`
        : ch.id === 'qr'
          ? 'QR sécurisé · scan terrain'
          : ch.description,
  }));
}

export function distributionShareMessage(input: DistributionInput): string {
  const url = `https://invora.app/e/${input.slug ?? input.eventId}`;
  if (input.universe === 'vendre') {
    return `🎫 ${input.title}\nBilletterie INVORA — réservez votre place :\n${url}`;
  }
  return `✉️ ${input.title}\nRejoignez l'expérience sur INVORA :\n${url}`;
}
