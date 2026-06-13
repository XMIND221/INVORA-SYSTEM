export type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  label: string;
  isPast: boolean;
  isLive: boolean;
};

export function parseEventCountdown(startsAt: string | null | undefined): CountdownParts | null {
  if (!startsAt) return null;
  const target = Date.parse(startsAt);
  if (Number.isNaN(target)) return null;

  const diff = target - Date.now();
  if (diff <= 0) {
    const hoursSince = Math.floor(Math.abs(diff) / 3_600_000);
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      label: hoursSince < 6 ? 'En cours' : 'Terminé',
      isPast: hoursSince >= 6,
      isLive: hoursSince < 6,
    };
  }

  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);

  if (days > 0) {
    return { days, hours, minutes, label: `${days}j ${hours}h`, isPast: false, isLive: false };
  }
  if (hours > 0) {
    return { days: 0, hours, minutes, label: `${hours}h ${minutes}min`, isPast: false, isLive: false };
  }
  return { days: 0, hours: 0, minutes, label: `${minutes} min`, isPast: false, isLive: false };
}
