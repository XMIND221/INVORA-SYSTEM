export function MissingSlug() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-6 text-center">
      <span className="text-lg font-semibold tracking-[0.35em] text-foreground">INVORA</span>
      <h1 className="text-xl font-semibold text-foreground">Lien d'invitation introuvable</h1>
      <p className="text-sm text-muted-foreground">
        Ouvrez le lien reçu sur WhatsApp par votre organisateur pour récupérer votre carte.
      </p>
    </main>
  );
}
