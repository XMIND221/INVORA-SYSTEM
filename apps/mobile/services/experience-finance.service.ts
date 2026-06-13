import {
  fetchFinanceReport,
  fetchOrganizerBalanceSummary,
  type FinanceReportRow,
} from '@/services/finance.service';
import type { EventFinanceSummary } from '@/types/experience-hub';

function sumPaid(rows: FinanceReportRow[], pick: (r: FinanceReportRow) => number | undefined): number {
  return rows
    .filter((r) => r.status === 'paid' || !r.status)
    .reduce((acc, r) => acc + (pick(r) ?? 0), 0);
}

export async function fetchEventFinanceSummary(
  eventId: string,
  organizerId: string,
): Promise<EventFinanceSummary> {
  const [report, balance] = await Promise.all([
    fetchFinanceReport('organizer', eventId),
    fetchOrganizerBalanceSummary(organizerId),
  ]);

  const rows = report.rows;

  return {
    revenueFcfa: sumPaid(rows, (r) => r.grossFcfa),
    invoraCommissionFcfa: sumPaid(rows, (r) => r.invoraCommissionFcfa),
    partnerCommissionFcfa: sumPaid(rows, (r) => r.partnerCommissionFcfa),
    organizerNetFcfa: sumPaid(rows, (r) => r.organizerNetFcfa),
    availableFcfa: balance.availableFcfa,
    pendingFcfa: balance.pendingFcfa,
    withdrawnFcfa: balance.withdrawnFcfa,
    settlementsCount: rows.length,
  };
}
