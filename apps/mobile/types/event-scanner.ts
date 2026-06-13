import type { ScannerGateCode } from '@invora-types/scanner';

export type ScannerAccessLevel = 'standard' | 'vip' | 'staff' | 'backstage' | 'all_zones';

export type EventStaffRole =
  | 'accueil'
  | 'scanner'
  | 'securite'
  | 'vip'
  | 'backstage'
  | 'partenaire'
  | 'media'
  | 'coordinateur';

export type ScannerShareCode = {
  id: string;
  code: string;
  label: string;
  scanLevel: ScannerAccessLevel;
  gateCode: ScannerGateCode;
  allowedGates: ScannerGateCode[];
  expiresAt: string;
  maxSessions: number;
  sessionCount: number;
  isActive: boolean;
  signature: string;
  shareLink: string;
  revokedAt: string | null;
  createdAt: string;
};

export type ScannerDeviceRow = {
  sessionId: string;
  sessionKind: 'temporary' | 'authenticated';
  deviceId: string;
  deviceLabel: string;
  gateCode: ScannerGateCode;
  scanLevel: ScannerAccessLevel;
  isActive: boolean;
  expiresAt: string | null;
  lastScanAt: string | null;
  startedAt: string;
  appVersion: string | null;
  activationCode: string | null;
};

export type ScannerStaffDashboard = {
  activeScanners: number;
  activeShareCodes: number;
  live: Record<string, unknown>;
  byGate: Record<string, number>;
};

export const SCAN_LEVEL_OPTIONS: { level: ScannerAccessLevel; label: string }[] = [
  { level: 'standard', label: 'Scanner Standard' },
  { level: 'vip', label: 'Scanner VIP' },
  { level: 'staff', label: 'Scanner Staff' },
  { level: 'backstage', label: 'Scanner Backstage' },
  { level: 'all_zones', label: 'Toutes zones' },
];

export const STAFF_ROLE_LABELS: Record<EventStaffRole, string> = {
  accueil: 'Accueil',
  scanner: 'Scanner',
  securite: 'Sécurité',
  vip: 'VIP',
  backstage: 'Backstage',
  partenaire: 'Partenaire',
  media: 'Média',
  coordinateur: 'Coordinateur',
};
