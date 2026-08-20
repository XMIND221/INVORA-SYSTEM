/**
 * Classement portefeuille Visiteur — À venir / Aujourd'hui / Utilisés / Expirés.
 */
export type VisitorPassBucket = 'upcoming' | 'today' | 'used' | 'expired';

export const VISITOR_PASS_BUCKET_LABELS: Record<VisitorPassBucket, string> = {
  upcoming: 'À venir',
  today: 'Aujourd\'hui',
  used: 'Utilisés',
  expired: 'Expirés',
};

export type PassLikeForBucket = {
  status?: string | null;
  startsAt?: string | null;
  usedAt?: string | null;
  expiresAt?: string | null;
};

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function classifyVisitorPass(
  pass: PassLikeForBucket,
  now = new Date(),
): VisitorPassBucket {
  const status = (pass.status ?? '').toLowerCase();
  if (status.includes('used') || status.includes('scanned') || status.includes('utilis') || pass.usedAt) {
    return 'used';
  }

  if (pass.expiresAt) {
    const exp = new Date(pass.expiresAt);
    if (!Number.isNaN(exp.getTime()) && exp.getTime() < now.getTime()) {
      return 'expired';
    }
  }

  if (pass.startsAt) {
    const start = new Date(pass.startsAt);
    if (!Number.isNaN(start.getTime())) {
      const day = startOfDay(now).getTime();
      const startDay = startOfDay(start).getTime();
      if (startDay === day) return 'today';
      if (startDay > day) return 'upcoming';
      // Passé sans used/expired → traité comme utiliséés
      return 'used';
    }
  }

  return 'upcoming';
}
