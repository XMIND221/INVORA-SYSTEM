import type {
  PassZoneAccess,
  ScannerDisplayStatus,
  ScannerGateCode,
  ScannerValidationDisplay,
  UniversalPassType,
} from '@invora-types/scanner';

export type UniversalPassRpcValidation = {
  scanId?: string;
  auditId?: string;
  result?: string;
  status?: string;
  displayStatus?: string;
  denialReason?: string;
  denialMessage?: string;
  firstName?: string;
  lastName?: string;
  holderName?: string;
  accessTypeLabel?: string;
  passType?: string;
  passTypeLabel?: string;
  zoneAccess?: PassZoneAccess[];
  eventTitle?: string;
  gateCode?: string;
  gateLabel?: string;
  passKind?: string;
  reference?: string;
  validationMs?: number;
  entryCount?: number | null;
  maxEntries?: number | null;
  partySize?: number | null;
};

function mapDisplayToResult(display: ScannerDisplayStatus): ScannerValidationDisplay['result'] {
  if (display === 'VALID') return 'valid';
  if (display === 'USED') return 'duplicate';
  if (display === 'EXPIRED') return 'expired';
  return 'invalid';
}

function mapZones(raw: unknown): PassZoneAccess[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return raw.map((z) => {
    const row = z as Record<string, unknown>;
    return {
      code: String(row.code ?? ''),
      label: String(row.label ?? row.code ?? ''),
      gateCode: row.gateCode != null ? (String(row.gateCode) as ScannerGateCode) : undefined,
    };
  });
}

export function mapUniversalPassValidation(row: UniversalPassRpcValidation): ScannerValidationDisplay {
  const displayStatus = (row.displayStatus ?? 'UNKNOWN') as ScannerValidationDisplay['displayStatus'];
  const holderName = row.holderName?.trim()
    || [row.firstName, row.lastName].filter(Boolean).join(' ').trim();

  const display: ScannerValidationDisplay = {
    scanId: String(row.scanId ?? ''),
    auditId: String(row.auditId ?? ''),
    result: (row.result as ScannerValidationDisplay['result']) ?? mapDisplayToResult(displayStatus),
    status: (row.status as ScannerValidationDisplay['status']) ?? 'denied',
    displayStatus,
    denialReason: row.denialReason as ScannerValidationDisplay['denialReason'],
    denialMessage: row.denialMessage,
    firstName: row.firstName ?? holderName.split(' ')[0] ?? '',
    lastName: row.lastName ?? holderName.split(' ').slice(1).join(' '),
    holderName: holderName || undefined,
    accessTypeLabel: row.accessTypeLabel ?? row.passTypeLabel ?? '—',
    passType: row.passType as UniversalPassType | undefined,
    passTypeLabel: row.passTypeLabel,
    zoneAccess: mapZones(row.zoneAccess),
    eventTitle: row.eventTitle ?? '',
    gateCode: (row.gateCode as ScannerGateCode) ?? 'main',
    gateLabel: row.gateLabel,
    passKind: (row.passKind as ScannerValidationDisplay['passKind']) ?? 'universal',
    reference: row.reference,
    validationMs: row.validationMs,
    entryCount: typeof row.entryCount === 'number' ? row.entryCount : null,
    maxEntries: typeof row.maxEntries === 'number' ? row.maxEntries : null,
    partySize: typeof row.partySize === 'number' ? row.partySize : null,
  };

  if (display.passKind === 'team' && display.result === 'valid') {
    display.accessTypeLabel = display.accessTypeLabel?.startsWith('Équipe')
      ? display.accessTypeLabel
      : `Équipe · ${display.accessTypeLabel || display.passTypeLabel || 'Terrain'}`;
  }

  if (!display.result) {
    display.result = mapDisplayToResult(display.displayStatus);
  }

  return display;
}

export const UNIVERSAL_PASS_TYPE_LABELS: Record<UniversalPassType, string> = {
  INVITATION: 'Invitation',
  BILLET: 'Billet',
  VIP: 'VIP',
  STAFF: 'Staff',
  MEDIA: 'Média',
  PARTENAIRE: 'Partenaire',
  ORGANISATEUR: 'Organisateur',
  BACKSTAGE: 'Backstage',
  SPONSOR: 'Sponsor',
  PRESS: 'Presse',
  CUSTOM: 'Accès',
};
