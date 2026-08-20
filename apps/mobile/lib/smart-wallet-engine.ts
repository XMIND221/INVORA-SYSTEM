import type { EventFinanceSummary } from '@/types/experience-hub';
import type { SmartWalletForecast } from '@/types/event-os';

type OrganizerFinanceRow = {
  availableFcfa?: number;
  pendingFcfa?: number;
  organizerNetFcfa?: number;
  invoraCommissionFcfa?: number;
};

/**
 * Synthèse wallet — chiffres backend uniquement (pas de projection heuristique).
 */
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
    recentRevenueCurve.length >= 2
      ? recentRevenueCurve
      : [net, net + pending, available].filter((v, i, arr) => i === 0 || v !== arr[i - 1]);

  const last = curve[curve.length - 1] ?? 0;
  const prev = curve[curve.length - 2] ?? last;
  const trend: SmartWalletForecast['trend'] =
    recentRevenueCurve.length >= 2
      ? last > prev * 1.05
        ? 'up'
        : last < prev * 0.95
          ? 'down'
          : 'flat'
      : 'flat';

  const trendLabel =
    recentRevenueCurve.length < 2
      ? 'Données live'
      : trend === 'up'
        ? 'Croissance'
        : trend === 'down'
          ? 'Ralentissement'
          : 'Stable';

  return {
    estimatedRevenueFcfa: Math.round(net),
    projectedCommissionFcfa: Math.round(commission),
    recommendedWithdrawalFcfa: Math.max(0, Math.floor(available)),
    trend,
    trendLabel,
    curve: curve.length ? curve : [0],
  };
}
