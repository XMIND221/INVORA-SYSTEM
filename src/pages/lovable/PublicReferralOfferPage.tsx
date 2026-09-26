import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '@/supabase/client';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { REFERRAL_CATEGORY_LABEL } from '@/lib/referral-admin';
import { savePendingReferralCode } from '@/lib/referral-pending';
import { useAuth } from '@/hooks/useAuth';

type Offer = {
  valid: boolean;
  code?: string;
  activityName?: string;
  category?: string;
  discountFromPct?: number;
  discountToPct?: number;
};

export default function PublicReferralOfferPage() {
  const { code: raw } = useParams<{ code: string }>();
  const code = (raw ?? '').trim().toUpperCase();
  const { isAuthenticated } = useAuth();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) {
      setError('Lien incomplet.');
      return;
    }
    savePendingReferralCode(code);
    void (async () => {
      const rpc = supabase.rpc as (
        name: string,
        params?: Record<string, unknown>,
      ) => ReturnType<typeof supabase.rpc>;
      const { data, error: rpcError } = await rpc('get_public_referral_offer', { p_code: code });
      if (rpcError) {
        setError(rpcError.message);
        return;
      }
      const row = (data ?? {}) as Offer;
      setOffer(row);
      if (!row.valid) setError('Ce code Parrainage n’est plus actif.');
      if (isAuthenticated && row.valid) {
        await rpc('accept_referral_code', { p_code: code });
      }
    })();
  }, [code, isAuthenticated]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-6 text-center">
      <span className="text-lg font-semibold tracking-[0.35em] text-foreground">INVORA</span>
      {error ? (
        <p className="text-sm text-muted-foreground">{error}</p>
      ) : !offer ? (
        <p className="text-sm text-muted-foreground">Chargement du code…</p>
      ) : (
        <>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{offer.code}</p>
          <h1 className="text-xl font-semibold text-foreground">
            {offer.discountFromPct}–{offer.discountToPct} % sur vos crédits
          </h1>
          <p className="text-sm text-muted-foreground">
            {offer.activityName}
            {offer.category ? ` · ${REFERRAL_CATEGORY_LABEL[offer.category] ?? offer.category}` : ''}
          </p>
          <p className="text-sm text-muted-foreground">
            Réduction 5 à 10 % selon le volume, attribution 12 mois. Le code est enregistré pour
            votre prochain achat de crédits.
          </p>
          <Link
            to={`${LOVABLE_ROUTES.credits}?ref=${encodeURIComponent(offer.code ?? code)}`}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Acheter des crédits
          </Link>
          <a href={`invora://r/${encodeURIComponent(offer.code ?? code)}`} className="text-sm underline">
            Ouvrir dans l’app INVORA
          </a>
        </>
      )}
    </main>
  );
}
