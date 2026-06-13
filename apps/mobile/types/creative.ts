export type CreativeVariant = {
  id: string;
  index: number;
  name: string;
  label: string;
  isSelected: boolean;
  identity: Record<string, unknown>;
};

export type CreativeAsset = {
  id: string;
  kind: string;
  label: string;
  format: string;
  widthPx?: number;
  heightPx?: number;
  storagePath?: string | null;
  spec: Record<string, unknown>;
};

export type CreativeStudio = {
  eventId: string;
  category: string | null;
  status: string;
  kitReady: boolean;
  selectedVariantId: string | null;
  variants: CreativeVariant[];
  assets: CreativeAsset[];
  invitationStyles: string[];
  ticketTiers: string[];
  badgeRoles: string[];
};
