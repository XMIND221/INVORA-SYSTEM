import { Link } from 'react-router-dom';
import { LOVABLE_ROUTES } from '@/lib/constants';

export default function CreditPurchaseReturnPage({ mode }: { mode: 'success' | 'cancel' }) {
  const isSuccess = mode === 'success';
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center space-y-4">
      <h1 className="text-2xl font-semibold">
        {isSuccess ? 'Retour INVORA' : 'Paiement annulé'}
      </h1>
      <p className="text-muted-foreground">
        {isSuccess
          ? 'Si votre paiement PayTech est confirmé, vos crédits seront ajoutés automatiquement.'
          : 'Aucun débit n’a été effectué.'}
      </p>
      <Link
        to={LOVABLE_ROUTES.credits}
        className="inline-block rounded-lg bg-foreground text-background px-4 py-2 text-sm font-medium"
      >
        Voir mes crédits
      </Link>
    </div>
  );
}
