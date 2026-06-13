import type { ScannerFieldAnalytics } from '@invora-types/scanner';
import type { ScannerHubSummary } from '@/types/experience-hub';
import type { SmartScannerInsight } from '@/types/event-os';

export function buildScannerInsights(
  live: ScannerHubSummary | null | undefined,
  field: ScannerFieldAnalytics | null | undefined,
): SmartScannerInsight {
  const validated = live?.validated ?? field?.validated ?? 0;
  const denied = live?.denied ?? field?.denied ?? 0;
  const total = validated + denied;

  const gates = field?.scansByGate ?? {};
  const gateEntries = Object.entries(gates).sort((a, b) => b[1] - a[1]);
  const topGate = gateEntries[0]?.[0] ?? null;
  const peakHour = field?.peakHour ?? null;

  let liveTraffic: SmartScannerInsight['liveTraffic'] = 'low';
  if (validated >= 50) liveTraffic = 'peak';
  else if (validated >= 25) liveTraffic = 'high';
  else if (validated >= 8) liveTraffic = 'normal';

  const alerts: string[] = [];
  const anomalies: string[] = [];

  if (denied > 0 && total > 0 && denied / total > 0.15) {
    alerts.push(`${Math.round((denied / total) * 100)}% de scans refusés — vérifiez les accès.`);
  }
  if (liveTraffic === 'peak' && topGate) {
    alerts.push(`Pic d'entrée · porte ${topGate} saturée.`);
  }
  if (validated === 0 && live?.scansToday === 0) {
    alerts.push('Aucun scan aujourd\'hui — activez le scanner terrain.');
  }

  if (gateEntries.length > 1) {
    const [top, second] = gateEntries;
    if (top && second && top[1] > second[1] * 3) {
      anomalies.push(`Déséquilibre portes : ${top[0]} (${top[1]}) vs ${second[0]} (${second[1]}).`);
    }
  }

  return { liveTraffic, topGate, peakHour, alerts, anomalies };
}
