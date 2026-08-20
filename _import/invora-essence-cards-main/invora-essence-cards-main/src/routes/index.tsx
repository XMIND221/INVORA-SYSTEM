import { createFileRoute } from "@tanstack/react-router";
import { OfficialCard, type CardVariant } from "@/components/OfficialCard";

import mariage from "@/assets/card-mariage.jpg";
import bapteme from "@/assets/card-bapteme.jpg";
import anniversaire from "@/assets/card-anniversaire.jpg";
import religieux from "@/assets/card-religieux.jpg";
import gala from "@/assets/card-gala.jpg";
import business from "@/assets/card-business.jpg";
import entreprise from "@/assets/card-entreprise.jpg";
import concert from "@/assets/card-concert.jpg";
import sport from "@/assets/card-sport.jpg";
import foire from "@/assets/card-foire.jpg";
import culturel from "@/assets/card-culturel.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INVORA — Cartes Officielles" },
      {
        name: "description",
        content:
          "Les Cartes Officielles INVORA : la vitrine premium et intemporelle de chaque événement, déclinée pour chaque univers.",
      },
      { property: "og:title", content: "INVORA — Cartes Officielles" },
      {
        property: "og:description",
        content:
          "Luxe moderne, minimalisme premium, signature INVORA. Une carte par univers d’événement.",
      },
    ],
  }),
  component: Index,
});

interface CardData {
  variant: CardVariant;
  name: string;
  date: string;
  location: string;
  photo: string;
}

const cards: CardData[] = [
  { variant: "mariage", name: "Camille & Antoine", date: "14 Juin 2026", location: "Château de Bagnols", photo: mariage },
  { variant: "bapteme", name: "Baptême de Léa", date: "22 Mars 2026", location: "Chapelle Saint-Roch", photo: bapteme },
  { variant: "anniversaire", name: "Les 40 ans d’Élise", date: "08 Mai 2026", location: "Hôtel de Crillon, Paris", photo: anniversaire },
  { variant: "religieux", name: "Office Solennel", date: "05 Avril 2026", location: "Basilique Notre-Dame", photo: religieux },
  { variant: "gala", name: "Gala de Bienfaisance", date: "12 Décembre 2026", location: "Opéra Garnier", photo: gala },
  { variant: "business", name: "Executive Summit", date: "17 Septembre 2026", location: "La Défense, Tour Majunga", photo: business },
  { variant: "entreprise", name: "Soirée Annuelle Maison V.", date: "20 Novembre 2026", location: "Pavillon Cambon", photo: entreprise },
  { variant: "concert", name: "Aurora — Live", date: "03 Juillet 2026", location: "Accor Arena", photo: concert },
  { variant: "sport", name: "Finale du Championnat", date: "29 Mai 2026", location: "Stade de France", photo: sport },
  { variant: "foire", name: "Foire d’Automne", date: "11–13 Octobre 2026", location: "Parc des Expositions", photo: foire },
  { variant: "culturel", name: "Nuit des Musées", date: "18 Mai 2026", location: "Musée d’Orsay", photo: culturel },
];

function Index() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="mx-auto max-w-7xl px-6 pt-20 pb-14 sm:pt-28 sm:pb-20">
        <p className="text-[0.7rem] uppercase tracking-[0.45em] text-muted-foreground">
          La Maison INVORA
        </p>
        <h1
          className="mt-6 text-5xl sm:text-7xl lg:text-8xl leading-[0.95] tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontWeight: 400 }}
        >
          Cartes Officielles
        </h1>
        <p className="mt-8 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground"
           style={{ fontFamily: "var(--font-serif)", fontStyle: "italic" }}>
          La vitrine principale de l’événement. Une photo, un nom, un instant.
          Onze univers, une seule signature.
        </p>
      </header>

      <section className="mx-auto max-w-7xl px-6 pb-32">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-12 lg:grid-cols-3 lg:gap-14">
          {cards.map((c) => (
            <OfficialCard
              key={c.variant}
              variant={c.variant}
              name={c.name}
              date={c.date}
              location={c.location}
              photo={c.photo}
            />
          ))}
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-6 py-12 text-center">
          <span className="text-[0.65rem] uppercase tracking-[0.5em] text-muted-foreground">
            INVORA — Édition 2026
          </span>
          <span className="text-xs text-muted-foreground" style={{ fontFamily: "var(--font-serif)", fontStyle: "italic" }}>
            L’art de recevoir, gravé sur le papier.
          </span>
        </div>
      </footer>
    </main>
  );
}
