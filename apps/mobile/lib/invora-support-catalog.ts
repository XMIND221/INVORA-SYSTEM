import type { CardLayoutFamily } from '@/lib/category-event-matrix';
import { buildEventPublicUrl } from '@/lib/communication-card';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { InvoraSupportDocumentProps } from '@/components/invora-card/InvoraSupportDocument';
import { PASS_CONFIG, resolveAccessPassType } from '@/lib/access-identity/pass-config';
import {
  INVITER_ACCESS_CODES,
  inviterAccessLabel,
  teamBadgeLabel,
  VENDRE_TICKET_CODES,
  vendreTicketLabel,
} from '@/lib/invora-supports';
import type { ExperienceUniverse } from '@/types/experience-create';

export type SupportDocumentKind = 'access_card' | 'ticket' | 'team_badge';

type CardFrameStyle = 'gold_editorial' | 'minimal_corporate' | 'ticket_stub';

export type InvoraSupportSpec = {
  id: string;
  code: string;
  documentKind: SupportDocumentKind;
  label: string;
  subtitle: string;
  formatLabel: string;
  width: number;
  height: number;
  structureLabel: string;
  sampleName: string;
  sampleReference?: string;
  layoutFamily: CardLayoutFamily;
  frameStyle: CardFrameStyle;
  accessCode: string;
  roleLabel: string;
};

/** Proportions ZIP prestige 340×580. */
const PASS_MASTER = {
  width: 1080,
  height: Math.round((1080 * 580) / 340),
  formatLabel: 'Pass · Access Identity',
};
const TICKET_MASTER = {
  width: 1080,
  height: Math.round((1080 * 580) / 340),
  formatLabel: 'Billet · Access Identity',
};
const BADGE_MASTER = {
  width: 1080,
  height: Math.round((1080 * 580) / 340),
  formatLabel: 'Badge · Access Identity',
};

function structureForAccessCode(code: string, roleLabel: string): string {
  const type = resolveAccessPassType(code || roleLabel);
  const cfg = PASS_CONFIG[type];
  return `${roleLabel} · ${cfg.tier} · ${cfg.tagline}`;
}

function layoutForPassCode(code: string): CardLayoutFamily {
  const type = resolveAccessPassType(code);
  if (type === 'vip' || type === 'vvip' || type === 'sponsor' || type === 'partenaire') {
    return 'prestige_invite';
  }
  if (type === 'presse' || type === 'staff' || type === 'organisation' || type === 'scanner' || type === 'securite') {
    return 'corporate';
  }
  if (type === 'participant' || type === 'technique') return 'live_ticket';
  return 'intimate';
}

function frameForLayout(layout: CardLayoutFamily): CardFrameStyle {
  if (layout === 'corporate') return 'minimal_corporate';
  if (layout === 'live_ticket') return 'ticket_stub';
  return 'gold_editorial';
}

function sampleNameFor(code: string, kind: SupportDocumentKind): string {
  if (kind === 'team_badge') return 'Marie Koné';
  const names: Record<string, string> = {
    standard: 'Aminata Diallo',
    vip: 'Ibrahim Touré',
    vvip: 'Fatou Sall',
    famille: 'Fatou Ndiaye',
    press: 'Jean-Marc Dubois',
    backstage: 'Sophie Martin',
    loge: 'Omar Benali',
    staff: 'Khadija Ndiaye',
  };
  return names[code] ?? 'Participant INVORA';
}

function sampleReference(code: string): string {
  const refs: Record<string, string> = {
    standard: 'INV-2026-STD-00482',
    vip: 'INV-2026-VIP-01007',
    vvip: 'INV-2026-VVIP-00003',
    backstage: 'INV-2026-BKS-00291',
    loge: 'INV-2026-LOG-00018',
    staff: 'INV-2026-STF-00844',
  };
  return refs[code] ?? `INV-2026-${code.toUpperCase()}-${Math.floor(1000 + Math.random() * 8999)}`;
}

function accessCardSpec(code: (typeof INVITER_ACCESS_CODES)[number]): InvoraSupportSpec {
  const roleLabel = inviterAccessLabel(code);
  const layout = layoutForPassCode(code);
  return {
    id: `access-${code}`,
    code,
    documentKind: 'access_card',
    label: code === 'standard' ? 'Carte invitation numérique' : `Carte ${roleLabel}`,
    subtitle: 'Access Identity · carte d\'accès individuelle',
    formatLabel: PASS_MASTER.formatLabel,
    width: PASS_MASTER.width,
    height: PASS_MASTER.height,
    structureLabel: structureForAccessCode(code, roleLabel),
    sampleName: sampleNameFor(code, 'access_card'),
    sampleReference: sampleReference(code),
    layoutFamily: layout,
    frameStyle: frameForLayout(layout),
    accessCode: code,
    roleLabel,
  };
}

function ticketSpec(code: (typeof VENDRE_TICKET_CODES)[number]): InvoraSupportSpec {
  const roleLabel = vendreTicketLabel(code);
  const layout = layoutForPassCode(code);
  return {
    id: `ticket-${code}`,
    code,
    documentKind: 'ticket',
    label: `Billet ${roleLabel}`,
    subtitle: 'Access Identity · billet numérique individuel',
    formatLabel: TICKET_MASTER.formatLabel,
    width: TICKET_MASTER.width,
    height: TICKET_MASTER.height,
    structureLabel: structureForAccessCode(code, roleLabel),
    sampleName: sampleNameFor(code, 'ticket'),
    sampleReference: sampleReference(code),
    layoutFamily: layout,
    frameStyle: frameForLayout(layout),
    accessCode: code,
    roleLabel,
  };
}

function teamBadgeSpec(universe: ExperienceUniverse): InvoraSupportSpec {
  const isVendreStaff = universe === 'vendre';
  const code = isVendreStaff ? 'staff' : 'organization';
  const roleLabel = isVendreStaff ? vendreTicketLabel('staff') : teamBadgeLabel('organization');
  const layout = layoutForPassCode(code);
  return {
    id: isVendreStaff ? 'staff-badge' : 'team-badge',
    code,
    documentKind: 'team_badge',
    label: isVendreStaff ? 'Badge Staff' : 'Badge Équipe',
    subtitle: 'Access Identity · badge nominatif',
    formatLabel: BADGE_MASTER.formatLabel,
    width: BADGE_MASTER.width,
    height: BADGE_MASTER.height,
    structureLabel: structureForAccessCode(code, roleLabel),
    sampleName: sampleNameFor('organization', 'team_badge'),
    sampleReference: 'INV-2026-TM-00204',
    layoutFamily: layout,
    frameStyle: frameForLayout(layout),
    accessCode: code,
    roleLabel,
  };
}

export function invoraSupportsForUniverse(universe: ExperienceUniverse): InvoraSupportSpec[] {
  if (universe === 'vendre') {
    return [...VENDRE_TICKET_CODES.map((code) => ticketSpec(code)), teamBadgeSpec(universe)];
  }
  return [...INVITER_ACCESS_CODES.map((code) => accessCardSpec(code)), teamBadgeSpec(universe)];
}

export function buildSampleSecureQr(
  eventId: string,
  eventSlug: string | undefined,
  support: InvoraSupportSpec,
): string {
  const base = buildEventPublicUrl(eventSlug, eventId);
  return `${base}/pass/${support.accessCode}/preview`;
}

export type SupportPreviewInput = {
  support: InvoraSupportSpec;
  eventId: string;
  eventSlug?: string;
  title: string;
  subtitle?: string;
  dateLabel?: string;
  location?: string;
  locationAddress?: string;
  coverUri?: string | null;
  organizer?: string;
  categorySlug: CreativeCategorySlug;
  universe: ExperienceUniverse;
};

export function buildSupportPreviewCard(input: SupportPreviewInput): InvoraSupportDocumentProps {
  const qr = buildSampleSecureQr(input.eventId, input.eventSlug, input.support);

  return {
    documentKind: input.support.documentKind,
    accessCode: input.support.accessCode,
    roleLabel: input.support.roleLabel,
    guestName: input.support.sampleName,
    qrValue: qr,
    reference: input.support.sampleReference,
    eventTitle: input.title,
    eventSubtitle: input.subtitle,
    dateLabel: input.dateLabel,
    location: input.location ?? input.locationAddress,
    coverUri: input.coverUri,
    categorySlug: input.categorySlug,
    universe: input.universe,
    width: input.support.width,
    height: input.support.height,
  };
}

export function supportsGenerationHint(universe: ExperienceUniverse): string {
  return universe === 'vendre'
    ? 'Aperçu des billets numériques et badges équipe — générés après achat via la Mother Card.'
    : 'Aperçu des cartes d\'accès et badges équipe — générées après réclamation par l\'invité.';
}
