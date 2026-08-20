import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { cardLayoutForCategory, type CardLayoutFamily } from '@/lib/category-event-matrix';
import { accessRoleMeta } from '@/lib/access-role-meta';
import { invoraLightTheme } from '@/lib/invora-card/palette';
import type {
  CardFrameStyle,
  CardModelBlocks,
  InvoraCardMode,
  InvoraCardPalette,
  InvoraCardProps,
  RoleBadgeStyle,
} from '@/lib/invora-card/types';
import type { InvoraLightTheme } from '@/lib/invora-card/palette';
import type { ExperienceUniverse } from '@/types/experience-create';

export type { CardFrameStyle, CardModelBlocks, RoleBadgeStyle } from '@/lib/invora-card/types';

export type ResolvedCardModel = {
  layoutFamily: CardLayoutFamily;
  theme: InvoraLightTheme;
  palette: InvoraCardPalette;
  frameStyle: CardFrameStyle;
  roleAccent: string;
  roleBadgeStyle: RoleBadgeStyle;
  blocks: CardModelBlocks;
};

const TEAM_CODES = new Set([
  'staff',
  'organization',
  'scanner',
  'security',
  'photographer',
  'videographer',
  'technician',
  'partner',
  'sponsor',
  'volunteer',
  'reception',
]);

const RESTRICTED_CODES = new Set(['backstage', 'loge', 'vvip']);

function frameStyleForLayout(layout: CardLayoutFamily): CardFrameStyle {
  if (layout === 'corporate') return 'minimal_corporate';
  if (layout === 'live_ticket') return 'ticket_stub';
  return 'gold_editorial';
}

function roleBadgeStyleForCode(code?: string): RoleBadgeStyle {
  if (!code) return 'guest';
  if (code === 'press') return 'press';
  if (TEAM_CODES.has(code)) return 'team';
  if (RESTRICTED_CODES.has(code) || code === 'vip') return 'premium';
  if (accessRoleMeta(code).tier === 'premium') return 'premium';
  if (accessRoleMeta(code).tier === 'operational') return 'team';
  return 'guest';
}

function blocksForLayout(
  layout: CardLayoutFamily,
  universe: ExperienceUniverse,
  mode: InvoraCardMode,
): CardModelBlocks {
  const isAccess = mode === 'access';
  const isComm = mode === 'communication' || mode === 'publish';
  const isVendre = universe === 'vendre';
  const isInviter = universe === 'inviter';

  switch (layout) {
    case 'intimate':
      return {
        showPrice: false,
        showPurchaseQr: isComm && isVendre,
        showClaimQr: isComm && isInviter,
        showAccessQr: isAccess,
        showGuestName: isAccess,
        allowTitleStack: true,
        roleBadgeAlign: 'center',
        emphasizeMeta: false,
        showSideAccent: false,
      };
    case 'prestige_invite':
      return {
        showPrice: false,
        showPurchaseQr: isComm && isVendre,
        showClaimQr: isComm && isInviter,
        showAccessQr: isAccess,
        showGuestName: isAccess,
        allowTitleStack: false,
        roleBadgeAlign: 'center',
        emphasizeMeta: false,
        showSideAccent: true,
      };
    case 'corporate':
      return {
        showPrice: isComm && isVendre,
        showPurchaseQr: isComm && isVendre,
        showClaimQr: isComm && isInviter,
        showAccessQr: isAccess,
        showGuestName: isAccess,
        allowTitleStack: false,
        roleBadgeAlign: 'left',
        emphasizeMeta: false,
        showSideAccent: false,
      };
    case 'live_ticket':
      return {
        showPrice: isComm && isVendre,
        showPurchaseQr: isComm && isVendre,
        showClaimQr: isComm && isInviter,
        showAccessQr: isAccess,
        showGuestName: isAccess,
        allowTitleStack: false,
        roleBadgeAlign: 'left',
        emphasizeMeta: false,
        showSideAccent: true,
      };
    case 'cultural':
      return {
        showPrice: false,
        showPurchaseQr: isComm && isVendre,
        showClaimQr: isComm && isInviter,
        showAccessQr: isAccess,
        showGuestName: isAccess,
        allowTitleStack: false,
        roleBadgeAlign: 'center',
        emphasizeMeta: true,
        showSideAccent: false,
      };
    default:
      return {
        showPrice: isComm && isVendre,
        showPurchaseQr: isComm && isVendre,
        showClaimQr: isComm && isInviter,
        showAccessQr: isAccess,
        showGuestName: isAccess,
        allowTitleStack: true,
        roleBadgeAlign: 'center',
        emphasizeMeta: false,
        showSideAccent: false,
      };
  }
}

export function resolveAccessCodeFromLabel(
  accessRoleLabel?: string,
  knownCodes?: string[],
): string | undefined {
  if (!accessRoleLabel) return undefined;
  const norm = accessRoleLabel.trim().toLowerCase();
  const aliases: Record<string, string> = {
    invité: 'standard',
    invite: 'standard',
    standard: 'standard',
    vip: 'vip',
    vvip: 'vvip',
    presse: 'press',
    backstage: 'backstage',
    loge: 'loge',
    staff: 'staff',
    organisation: 'organization',
    organization: 'organization',
    sécurité: 'security',
    securite: 'security',
    scanner: 'scanner',
    photographe: 'photographer',
    vidéaste: 'videographer',
    videaste: 'videographer',
    technique: 'technician',
    partenaire: 'partner',
    sponsor: 'sponsor',
    bénévole: 'volunteer',
    benevole: 'volunteer',
  };
  if (aliases[norm]) return aliases[norm];
  if (knownCodes?.includes(norm)) return norm;
  return undefined;
}

export function resolveCardModel(input: {
  categorySlug: CreativeCategorySlug | '';
  universe: ExperienceUniverse;
  mode?: InvoraCardMode;
  accessCode?: string;
}): ResolvedCardModel {
  const mode = input.mode ?? 'communication';
  const layoutFamily = cardLayoutForCategory(input.categorySlug || 'entreprise', input.universe);
  const theme = invoraLightTheme(input.categorySlug, input.universe);
  const accessCode = input.accessCode;
  const meta = accessCode ? accessRoleMeta(accessCode) : accessRoleMeta('standard');
  const roleBadgeStyle = roleBadgeStyleForCode(accessCode);

  return {
    layoutFamily,
    theme,
    palette: {
      primary: theme.primary,
      accent: theme.accent,
      text: theme.text,
      surface: theme.surface,
      ink: theme.ink,
    },
    frameStyle: frameStyleForLayout(layoutFamily),
    roleAccent: meta.accent,
    roleBadgeStyle,
    blocks: blocksForLayout(layoutFamily, input.universe, mode),
  };
}

export function enrichInvoraCardProps(props: InvoraCardProps): InvoraCardProps {
  const resolved = resolveCardModel({
    categorySlug: props.categorySlug ?? '',
    universe: props.universe ?? 'inviter',
    mode: props.mode,
    accessCode:
      props.accessCode ?? resolveAccessCodeFromLabel(props.accessRoleLabel),
  });
  return {
    ...props,
    layoutFamily: props.layoutFamily ?? resolved.layoutFamily,
    frameStyle: props.frameStyle ?? resolved.frameStyle,
    roleAccent: props.roleAccent ?? resolved.roleAccent,
    roleBadgeStyle: props.roleBadgeStyle ?? resolved.roleBadgeStyle,
    blocks: props.blocks ?? resolved.blocks,
    palette: props.palette ?? resolved.palette,
  };
}
