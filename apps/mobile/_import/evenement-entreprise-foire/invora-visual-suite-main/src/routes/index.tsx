import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INVORA — Kits visuels premium" },
      { name: "description", content: "20 identités visuelles premium pour la plateforme événementielle INVORA." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center px-6">
      <div className="max-w-xl text-center">
        <p className="text-xs tracking-[0.45em] text-amber-400 font-semibold">INVORA · STUDIO</p>
        <h1 className="mt-4 text-5xl font-bold tracking-tight">Identités visuelles premium</h1>
        <p className="mt-4 text-neutral-400">
          20 kits React Native — Événement d'entreprise &amp; Foire. Photo hero dominante, palette
          dynamique, un layout unique par kit.
        </p>
        <Link
          to="/kits"
          className="inline-flex mt-8 items-center justify-center rounded-md bg-amber-400 px-6 py-3 text-sm font-bold tracking-widest text-neutral-950 hover:bg-amber-300 transition uppercase"
        >
          Voir les 20 kits
        </Link>
      </div>
    </div>
  );
}
