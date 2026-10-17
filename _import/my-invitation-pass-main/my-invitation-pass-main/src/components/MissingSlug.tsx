export function MissingSlug() {
  return (
    <main className="invora-claim mx-auto flex w-full max-w-md flex-col justify-center gap-4 px-6 text-center">
      <img
        src="/brand/invora-symbole-transparent.png"
        alt="INVORA"
        className="mx-auto h-14 w-auto object-contain"
      />
      <h1 className="text-xl font-semibold text-foreground">Lien d'invitation introuvable</h1>
      <p className="text-sm text-muted-foreground">
        Ouvrez le lien reçu sur WhatsApp par votre organisateur pour récupérer votre carte.
      </p>
    </main>
  );
}
