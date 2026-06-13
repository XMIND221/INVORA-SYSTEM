import type { HubBilletsData } from '@/types/hub-operations';

export type VendreHubPhase = 'configure' | 'price_stock' | 'publish' | 'track';

export type VendreMission = {
  phase: VendreHubPhase;
  stepNumber: number;
  stepTotal: number;
  stepLabel: string;
  headline: string;
  hint: string;
  progressLabel: string;
  progressLine: string;
  progressPct: number;
  ctaLabel: string;
  typesSummary?: string;
};

type Input = {
  data: HubBilletsData | null | undefined;
  eventPublished: boolean;
  eventOnSale: boolean;
};

function pct(current: number, total: number): number {
  if (total <= 0) return current > 0 ? 100 : 0;
  return Math.min(100, Math.round((current / total) * 100));
}

function typesIncomplete(types: HubBilletsData['types']): boolean {
  return types.some((t) => t.priceFcfa <= 0 || t.stock == null || t.stock <= 0);
}

export function detectVendreHubPhase(input: Input): VendreHubPhase {
  const types = input.data?.types ?? [];
  if (types.length === 0) return 'configure';
  if (typesIncomplete(types)) return 'price_stock';
  if (!input.eventPublished && !input.eventOnSale) return 'publish';
  return 'track';
}

export function buildVendreMission(input: Input): VendreMission {
  const phase = detectVendreHubPhase(input);
  const data = input.data;
  const types = data?.types ?? [];
  const typeCount = types.length;
  const totalCapacity = data?.totalCapacity ?? 0;
  const totalSold = data?.totalSold ?? data?.ticketsSold ?? 0;
  const typesSummary =
    typeCount > 0
      ? `${typeCount} type${typeCount > 1 ? 's' : ''} · ${totalCapacity} places`
      : undefined;

  switch (phase) {
    case 'configure':
      return {
        phase,
        stepNumber: 1,
        stepTotal: 4,
        stepLabel: 'Types de billets',
        headline: 'Créez vos catégories tarifaires',
        hint: 'Standard, VIP, VVIP, Early Bird… — chaque type a son prix et son stock.',
        progressLabel: 'Types configurés',
        progressLine: '0 type',
        progressPct: 8,
        ctaLabel: 'Créer un billet',
        typesSummary: 'Aucun type',
      };
    case 'price_stock':
      return {
        phase,
        stepNumber: 2,
        stepTotal: 4,
        stepLabel: 'Prix & stock',
        headline: 'Fixez prix et quantités',
        hint: 'Chaque type doit avoir un prix et une quantité avant publication.',
        progressLabel: 'Types prêts',
        progressLine: `${typeCount} type${typeCount > 1 ? 's' : ''}`,
        progressPct: pct(typeCount - types.filter((t) => t.priceFcfa <= 0 || !t.stock).length, typeCount),
        ctaLabel: 'Compléter les types',
        typesSummary,
      };
    case 'publish':
      return {
        phase,
        stepNumber: 3,
        stepTotal: 4,
        stepLabel: 'Publication',
        headline: 'Publiez la billetterie',
        hint: `${totalCapacity} places configurées — activez la page publique avant de partager.`,
        progressLabel: 'Catalogue prêt',
        progressLine: `${typeCount} type${typeCount > 1 ? 's' : ''} · ${totalCapacity} places`,
        progressPct: 85,
        ctaLabel: 'Publier la billetterie',
        typesSummary,
      };
    case 'track':
    default:
      return {
        phase,
        stepNumber: 4,
        stepTotal: 4,
        stepLabel: 'Ventes',
        headline: totalSold > 0 ? 'Vos billets se vendent' : 'Partagez pour vendre',
        hint:
          totalSold > 0
            ? `${totalSold} vendu${totalSold > 1 ? 's' : ''} — suivez les revenus et le scanner.`
            : 'Catalogue publié — ouvrez Distribution pour partager le lien public.',
        progressLabel: 'Billets vendus',
        progressLine:
          totalCapacity > 0 ? `${totalSold} / ${totalCapacity}` : String(totalSold),
        progressPct: pct(totalSold, totalCapacity),
        ctaLabel: totalSold > 0 ? 'Voir les statistiques' : 'Ouvrir Distribution',
        typesSummary,
      };
  }
}

export function ticketingStatusLabel(status: string): string {
  const map: Record<string, string> = {
    draft: 'Brouillon',
    published: 'Publié',
    on_sale: 'En vente',
    sold_out: 'Épuisé',
    ended: 'Terminé',
    archived: 'Archivé',
  };
  return map[status] ?? status;
}
