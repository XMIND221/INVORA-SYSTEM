export type TicketTypePresetCode =
  | 'standard'
  | 'vip'
  | 'vvip'
  | 'early_bird'
  | 'sponsor'
  | 'custom';

export type TicketBenefit = {
  id: string;
  label: string;
  included: boolean;
};

export type TicketTypePreset = {
  code: TicketTypePresetCode;
  name: string;
  defaultPriceFcfa: number;
  defaultQuantity: number;
  benefits: TicketBenefit[];
};

const STANDARD_BENEFITS: TicketBenefit[] = [
  { id: 'entry', label: 'Entrée standard', included: true },
  { id: 'badge', label: 'Badge participant', included: true },
];

const VIP_BENEFITS: TicketBenefit[] = [
  { id: 'entry_vip', label: 'Entrée VIP', included: true },
  { id: 'zone_vip', label: 'Zone VIP', included: true },
  { id: 'badge_vip', label: 'Badge VIP', included: true },
  { id: 'parking', label: 'Parking', included: true },
  { id: 'cocktail', label: 'Cocktail', included: true },
];

const VVIP_BENEFITS: TicketBenefit[] = [
  ...VIP_BENEFITS,
  { id: 'backstage', label: 'Accès backstage', included: true },
  { id: 'meet', label: 'Rencontre artiste', included: true },
];

export const TICKET_TYPE_PRESETS: TicketTypePreset[] = [
  {
    code: 'standard',
    name: 'Standard',
    defaultPriceFcfa: 10_000,
    defaultQuantity: 300,
    benefits: STANDARD_BENEFITS,
  },
  {
    code: 'vip',
    name: 'VIP',
    defaultPriceFcfa: 25_000,
    defaultQuantity: 150,
    benefits: VIP_BENEFITS,
  },
  {
    code: 'vvip',
    name: 'VVIP',
    defaultPriceFcfa: 50_000,
    defaultQuantity: 50,
    benefits: VVIP_BENEFITS,
  },
  {
    code: 'early_bird',
    name: 'Early Bird',
    defaultPriceFcfa: 7_500,
    defaultQuantity: 100,
    benefits: STANDARD_BENEFITS,
  },
  {
    code: 'sponsor',
    name: 'Sponsor',
    defaultPriceFcfa: 100_000,
    defaultQuantity: 20,
    benefits: [
      ...VVIP_BENEFITS,
      { id: 'visibility', label: 'Visibilité sponsor', included: true },
    ],
  },
  {
    code: 'custom',
    name: 'Personnalisé',
    defaultPriceFcfa: 10_000,
    defaultQuantity: 100,
    benefits: [{ id: 'entry', label: 'Entrée', included: true }],
  },
];

export function presetByCode(code: string): TicketTypePreset | undefined {
  return TICKET_TYPE_PRESETS.find((p) => p.code === code);
}

export function cloneBenefits(benefits: TicketBenefit[]): TicketBenefit[] {
  return benefits.map((b) => ({ ...b }));
}

export function parseBenefits(raw: unknown): TicketBenefit[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    .map((item, index) => ({
      id: String(item.id ?? `benefit_${index}`),
      label: String(item.label ?? 'Accès'),
      included: item.included !== false,
    }));
}
