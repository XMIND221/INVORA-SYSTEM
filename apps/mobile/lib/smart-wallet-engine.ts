import type { EventFinanceSummary } from '@/types/experience-hub';
import type { SmartWalletForecast } from '@/types/event-os';

type OrganizerFinanceRow = {
  availableFcfa?: number;
  pendingFcfa?: number;
  organizerNetFcfa?: number;
  invoraCommissionFcfa?: number;
};

export function buildSmartWalletForecast(
  dashboard: OrganizerFinanceRow | null | undefined,
  finance: EventFinanceSummary | null | undefined,
  recentRevenueCurve: number[] = [],
): SmartWalletForecast {
  const available = dashboard?.availableFcfa ?? finance?.availableFcfa ?? 0;
  const net = finance?.organizerNetFcfa ?? dashboard?.organizerNetFcfa ?? 0;
  const commission = finance?.invoraCommissionFcfa ?? dashboard?.invoraCommissionFcfa ?? 0;
  const pending = finance?.pendingFcfa ?? dashboard?.pendingFcfa ?? 0;

  const curve =
    recentRevenueCurve.length >= 3
      ? recentRevenueCurve
      : [Math.max(0, net * 0.4), Math.max(0, net * 0.7), net, net + pending * 0.3, available];

  const last = curve[curve.length - 1] ?? 0;
  const prev = curve[curve.length - 2] ?? 0;
  const trend: SmartWalletForecast['trend'] =
    last > prev * 1.05 ? 'up' : last < prev * 0.95 ? 'down' : 'flat';

  const trendLabel =
    trend === 'up' ? 'Croissance' : trend === 'down' ? 'Ralentissement' : 'Stable';

  const estimatedRevenueFcfa = Math.round(net + pending * 0.6);
  const projectedCommissionFcfa = Math.round(commission * 1.1);
  const recommendedWithdrawalFcfa = Math.max(0, Math.floor(available * 0.7));

  return {
    estimatedRevenueFcfa,
    projectedCommissionFcfa,
    recommendedWithdrawalFcfa,
    trend,
    trendLabel,
    curve,
  };
}
