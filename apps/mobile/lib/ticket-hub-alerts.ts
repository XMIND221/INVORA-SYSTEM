import { formatTicketDateShort } from '@/lib/ticket-type-visuals';
import type { HubBilletsData } from '@/types/hub-operations';

export type TicketHubAlert = {
  id: string;
  tone: 'info' | 'warning' | 'success';
  message: string;
};

type Input = {
  data: HubBilletsData;
  eventPublished: boolean;
  daysUntilEvent?: number | null;
};

function daysUntil(iso: string | null): number | null {
  if (!iso) return null;
  const end = new Date(iso);
  if (Number.isNaN(end.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function buildTicketHubAlerts(input: Input): TicketHubAlert[] {
  const { data, eventPublished } = input;
  const alerts: TicketHubAlert[] = [];

  if (data.types.length === 0) {
    alerts.push({
      id: 'no_types',
      tone: 'info',
      message: 'Créez Standard, VIP et VVIP — ou utilisez le pack de démarrage.',
    });
    return alerts;
  }

  for (const t of data.types) {
    if (!t.isActive) continue;
    if (t.stock != null && t.remaining != null && t.remaining > 0 && t.remaining <= 20) {
      alerts.push({
        id: `low_${t.id}`,
        tone: 'warning',
        message: `${t.name} : plus que ${t.remaining} place${t.remaining > 1 ? 's' : ''}.`,
      });
    }
    if (t.code === 'early_bird' && t.saleEndsAt) {
      const d = daysUntil(t.saleEndsAt);
      if (d != null && d >= 0 && d <= 3) {
        alerts.push({
          id: `early_${t.id}`,
          tone: 'warning',
          message: `Early Bird expire ${d === 0 ? "aujourd'hui" : `dans ${d} jour${d > 1 ? 's' : ''}`} (${formatTicketDateShort(t.saleEndsAt)}).`,
        });
      }
    }
    if (t.stock != null && t.remaining === 0 && t.sold > 0) {
      alerts.push({
        id: `soldout_${t.id}`,
        tone: 'info',
        message: `${t.name} épuisé — proposez un autre type aux acheteurs.`,
      });
    }
  }

  if (eventPublished && data.totalSold === 0) {
    alerts.push({
      id: 'share',
      tone: 'info',
      message: 'Catalogue publié — partagez le lien via Distribution.',
    });
  }

  if (data.totalSold > 0) {
    alerts.push({
      id: 'sales_ok',
      tone: 'success',
      message: `${data.totalSold} billet${data.totalSold > 1 ? 's' : ''} vendu${data.totalSold > 1 ? 's' : ''} — suivez les revenus et le scanner.`,
    });
  }

  return alerts.slice(0, 4);
}
