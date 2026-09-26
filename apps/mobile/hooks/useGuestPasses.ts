import { useQuery } from '@tanstack/react-query';
import { fetchDigitalPass } from '@/services/digital-pass.service';
import { listGuestPassesForDevice } from '@/services/guest-access.service';
import { listGuestPasses } from '@/services/guest-pass-cache.service';

async function hydrateGuestPasses() {
  const cached = await listGuestPasses();
  try {
    const remote = await listGuestPassesForDevice();
    const known = new Set(
      cached.flatMap((p) => [p.publicToken, p.reference, p.qrPayload].filter(Boolean)),
    );
    for (const row of remote) {
      const key = row.publicToken || row.reference;
      if (!key || known.has(key)) continue;
      const pass = await fetchDigitalPass(key);
      if (pass) {
        known.add(pass.publicToken);
        known.add(pass.reference);
      }
    }
  } catch {
    /* cache local suffit hors ligne */
  }
  return listGuestPasses();
}

export function useGuestPasses() {
  return useQuery({
    queryKey: ['guest-passes'],
    queryFn: hydrateGuestPasses,
    staleTime: 5_000,
  });
}
