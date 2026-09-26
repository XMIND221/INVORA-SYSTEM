import type { PublicOffer } from '@/services/venue-discovery.service';

export type VenueBasketLine = {
  ticketTypeId: string;
  seats: number;
  offerName: string;
  priceFcfa: number;
  remaining: number | null;
};

export function clampSeats(requested: number, remaining: number | null | undefined): number {
  if (!Number.isFinite(requested)) return 0;
  let q = Math.trunc(requested);
  if (q < 0) q = 0;
  if (remaining == null) return Math.min(q, 20);
  const stock = Math.max(0, Math.trunc(remaining));
  return Math.min(q, stock, 20);
}

export function basketLinesFromSeats(
  offers: PublicOffer[],
  seatsById: Record<string, number>,
): VenueBasketLine[] {
  const lines: VenueBasketLine[] = [];
  for (const offer of offers) {
    const seats = clampSeats(seatsById[offer.id] ?? 0, offer.remaining);
    if (seats < 1) continue;
    lines.push({
      ticketTypeId: offer.id,
      seats,
      offerName: offer.name,
      priceFcfa: offer.priceFcfa,
      remaining: offer.remaining,
    });
  }
  return lines;
}

export function basketCardCount(lines: VenueBasketLine[]): number {
  return lines.length;
}

export function basketTotalSeats(lines: VenueBasketLine[]): number {
  return lines.reduce((sum, line) => sum + line.seats, 0);
}

export function basketSubtotalFcfa(lines: VenueBasketLine[]): number {
  return lines.reduce((sum, line) => sum + line.priceFcfa * line.seats, 0);
}
