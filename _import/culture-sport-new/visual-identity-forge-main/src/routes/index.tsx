import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INVORA · Kits visuels" },
      { name: "description", content: "20 identités visuelles premium INVORA pour événements culturels et sportifs." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <div className="max-w-2xl text-center">
        <p className="text-xs tracking-[0.4em] uppercase text-muted-foreground">INVORA</p>
        <h1 className="mt-4 text-5xl md:text-6xl font-semibold tracking-tight text-foreground">
          Marketplace de kits visuels
        </h1>
        <p className="mt-5 text-base text-muted-foreground">
          20 identités premium — 10 événements culturels, 10 événements sportifs.
          Composants React Native paramétrables, prévisualisés ici via react-native-web.
        </p>
        <Link
          to="/kits"
          className="mt-8 inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 text-sm font-medium tracking-wide text-primary-foreground hover:bg-primary/90"
        >
          Voir les 20 kits →
        </Link>
      </div>
    </div>
  );
}
