import * as FileSystem from 'expo-file-system/legacy';
import { Share } from 'react-native';
import type { FinanceLedgerRow } from '@/types/finance';

export type ReportKind = 'participants' | 'sales' | 'revenue' | 'scans' | 'team';

export const REPORT_KIND_LABEL: Record<ReportKind, string> = {
  participants: 'Participants',
  sales: 'Ventes',
  revenue: 'Revenus',
  scans: 'Scans',
  team: 'Équipe',
};

function escapeCsv(value: string | number | null | undefined): string {
  const s = String(value ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/** Export CSV finance — données RPC existantes, aucun calcul côté client. */
export function financeReportToCsv(rows: FinanceLedgerRow[]): string {
  const header = 'date,reference,univers,brut,commission_invora,partenaire,net_organisateur,statut';
  const lines = rows.map((r) =>
    [
      escapeCsv(r.at),
      escapeCsv(r.reference),
      escapeCsv(r.universe),
      escapeCsv(r.grossFcfa),
      escapeCsv(r.invoraCommissionFcfa ?? r.commissionFcfa),
      escapeCsv(r.partnerCommissionFcfa),
      escapeCsv(r.organizerNetFcfa),
      escapeCsv(r.status),
    ].join(','),
  );
  return [header, ...lines].join('\n');
}

export function guestsToCsv(
  rows: { name: string; phone?: string; accessLabel: string; status: string }[],
): string {
  const header = 'nom,telephone,type_acces,statut';
  const lines = rows.map((r) =>
    [escapeCsv(r.name), escapeCsv(r.phone), escapeCsv(r.accessLabel), escapeCsv(r.status)].join(','),
  );
  return [header, ...lines].join('\n');
}

export function teamToCsv(
  rows: { name: string; mission: string; status: string }[],
): string {
  const header = 'nom,mission,statut';
  const lines = rows.map((r) =>
    [escapeCsv(r.name), escapeCsv(r.mission), escapeCsv(r.status)].join(','),
  );
  return [header, ...lines].join('\n');
}

export async function shareCsvFile(filename: string, csv: string): Promise<void> {
  const path = `${FileSystem.cacheDirectory}${filename}`;
  await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 });
  await Share.share({
    title: filename,
    message: csv.length < 4000 ? csv : `Export ${filename} — ouvrez le fichier partagé.`,
    url: path,
  });
}

export function eventKpiToCsv(input: {
  title: string;
  universe: string;
  distributed: number;
  scans: number;
  ticketsSold: number;
  revenueFcfa: number;
}): string {
  const header = 'evenement,univers,distribues,scans,billets_vendus,revenus_fcfa';
  const line = [
    escapeCsv(input.title),
    escapeCsv(input.universe),
    escapeCsv(input.distributed),
    escapeCsv(input.scans),
    escapeCsv(input.ticketsSold),
    escapeCsv(input.revenueFcfa),
  ].join(',');
  return [header, line].join('\n');
}
export function pdfExportUnavailableMessage(): string {
  return 'Export PDF — utilisez le partage CSV ou exportez depuis le hub web.';
}
