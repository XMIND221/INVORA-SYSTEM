import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/supabase/client';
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
    let done = false;
    // Jamais de chargement sans fin : au bout de 12 s, on le dit.
    const timer = window.setTimeout(() => {
      if (!done) setError('Le code n’a pas pu être vérifié. Vérifiez votre connexion et réessayez.');
    }, 12000);
    void (async () => {
      try {
        // Lié au client : sans .bind, l’appel échouait et la page chargeait sans fin.
        const rpc = supabase.rpc.bind(supabase) as unknown as (
          name: string,
          params?: Record<string, unknown>,
        ) => ReturnType<typeof supabase.rpc>;
        const { data, error: rpcError } = await rpc('get_public_referral_offer', { p_code: code });
        done = true;
        if (rpcError) {
          setError('Ce code Parrainage est introuvable.');
          return;
        }
        const row = (data ?? {}) as Offer;
        if (!row.valid) {
          setError('Ce code Parrainage est introuvable ou n’est plus actif.');
          return;
        }
        setOffer(row);
        if (isAuthenticated) {
          await rpc('accept_referral_code', { p_code: code });
        }
      } catch {
        done = true;
        setError('Le code n’a pas pu être vérifié. Vérifiez votre connexion et réessayez.');
      } finally {
        window.clearTimeout(timer);
      }
    })();
    return () => window.clearTimeout(timer);
  }, [code, isAuthenticated]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-6 text-center">
      <img src="/brand/invora-typo-nuit.png" alt="INVORA" className="block w-auto mx-auto" style={{ height: 20 }} />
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
          <a
            href={`invora://r/${encodeURIComponent(offer.code ?? code)}`}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Ouvrir dans l’app INVORA
          </a>
        </>
      )}
    </main>
  );
}
