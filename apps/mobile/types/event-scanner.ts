import type { ScannerGateCode } from '@invora-types/scanner';

/** Rôles terrain Jour J — distincts des types de billets. */
export type TerrainScannerRole =
  | 'accueil'
  | 'vip'
  | 'presse'
  | 'staff'
  | 'securite'
  | 'backstage'
  | 'organisation';

/** Niveau backend (RPC Supabase) — mappé depuis le rôle terrain. */
export type ScannerAccessLevel = 'standard' | 'vip' | 'staff' | 'backstage' | 'all_zones';

export type TerrainScannerRoleDef = {
  id: TerrainScannerRole;
  label: string;
  headline: string;
  description: string;
  tip: string;
  scanLevel: ScannerAccessLevel;
  defaultGate: ScannerGateCode;
  permissions: string[];
  allowedAccessTypes: string[];
  accent: string;
  icon: string;
};

export type ScannerShareCode = {
  id: string;
  code: string;
  label: string;
  terrainRole: TerrainScannerRole;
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

export type ScannerSessionApprovalStatus = 'pending' | 'approved' | 'rejected';

export type ScannerDeviceRow = {
  sessionId: string;
  sessionKind: 'temporary' | 'authenticated';
  deviceId: string;
  deviceLabel: string;
  gateCode: ScannerGateCode;
  terrainRole: TerrainScannerRole;
  scanLevel: ScannerAccessLevel;
  isActive: boolean;
  approvalStatus: ScannerSessionApprovalStatus;
  roleLabel?: string;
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

export type ScannerLiveFeedRow = {
  id: string;
  at: string;
  guestName: string;
  accessTypeLabel: string;
  gateCode: ScannerGateCode;
  gateLabel: string;
  agentName: string;
  deviceLabel: string;
  status: 'validated' | 'denied' | 'duplicate';
  displayStatus?: string;
};

/** @deprecated — utiliser TERRAIN_SCANNER_ROLES */
export const SCAN_LEVEL_OPTIONS: { level: ScannerAccessLevel; label: string }[] = [];

export const STAFF_ROLE_LABELS: Record<string, string> = {
  accueil: 'Accueil',
  scanner: 'Scanner',
  securite: 'Sécurité',
  vip: 'VIP',
  backstage: 'Backstage',
  partenaire: 'Partenaire',
  media: 'Média',
  coordinateur: 'Coordinateur',
};
