
export default function CreditPurchaseReturnPage({ mode }: { mode: 'success' | 'cancel' }) {
  const isSuccess = mode === 'success';
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center space-y-4">
      <h1 className="text-2xl font-semibold">
        {isSuccess ? 'Retour INVORA' : 'Paiement annulé'}
      </h1>
      <p className="text-muted-foreground">
        {isSuccess
          ? 'Si votre paiement Bictorys est confirmé, vos crédits seront ajoutés automatiquement.'
          : 'Aucun débit n’a été effectué.'}
      </p>
      <a
        href="invora://credits"
        className="inline-block rounded-lg bg-foreground text-background px-4 py-2 text-sm font-medium"
      >
        Ouvrir l’app INVORA
      </a>
    </div>
  );
}
