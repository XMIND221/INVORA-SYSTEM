import { isPaytechTestMode } from '@/lib/paytech-env';

export function PaytechTestModeBanner() {
  if (!isPaytechTestMode()) return null;

  return (
    <div
      className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
      role="status"
    >
      <p className="font-medium">Mode test PayTech</p>
      <p className="mt-1 text-amber-900">
        PayTech débite un montant aléatoire (100–150 F) au lieu du prix affiché. Les crédits du pack
        sont tout de même ajoutés après confirmation.
      </p>
    </div>
  );
}
