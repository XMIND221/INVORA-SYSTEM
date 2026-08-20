import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AccessCard, ALL_TIERS, TIERS, type Tier } from "@/components/AccessCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INVORA · Access Card Library" },
      { name: "description", content: "Premium digital access card system — the complete INVORA visual library." },
    ],
  }),
  component: Index,
});

const SAMPLE: Record<Tier, { name: string; role: string; event: string; date: string }> = {
  invite:       { name: "Léa Marchand",       role: "Invitée officielle",       event: "Mariage de Mamadou & Awa",   date: "14 · 09 · 2026" },
  famille:      { name: "Famille Bernard",    role: "Cercle familial",          event: "Mariage de Mamadou & Awa",   date: "14 · 09 · 2026" },
  vip:          { name: "Alexandre Reyes",    role: "Invité privilégié",        event: "Gala INVORA · Édition I",    date: "22 · 11 · 2026" },
  vvip:         { name: "Sofia El Amrani",    role: "Black Diamond",            event: "Gala INVORA · Édition I",    date: "22 · 11 · 2026" },
  participant:  { name: "Yanis Dubois",       role: "Participant inscrit",      event: "Forum Innovation Afrique",   date: "03 · 10 · 2026" },
  presse:       { name: "Camille Nguyen",     role: "Le Monde · Reporter",      event: "Forum Innovation Afrique",   date: "03 · 10 · 2026" },
  photographe:  { name: "Hugo Lefèvre",       role: "Photographe accrédité",    event: "Forum Innovation Afrique",   date: "03 · 10 · 2026" },
  videaste:     { name: "Mira Costa",         role: "Réalisatrice · Captation", event: "Forum Innovation Afrique",   date: "03 · 10 · 2026" },
  staff:        { name: "Karim Benali",       role: "Staff opérationnel",       event: "Conférence Internationale",  date: "18 · 05 · 2026" },
  organisation: { name: "Élodie Rousseau",    role: "Direction projet",         event: "Conférence Internationale",  date: "18 · 05 · 2026" },
  scanner:      { name: "Noé Tanaka",         role: "Agent de contrôle",        event: "Conférence Internationale",  date: "18 · 05 · 2026" },
  securite:     { name: "Marc Olivieri",      role: "Chef d'équipe sécurité",   event: "Conférence Internationale",  date: "18 · 05 · 2026" },
  benevole:     { name: "Inès Moreau",        role: "Bénévole · Accueil",       event: "Masterclass Leadership",     date: "27 · 06 · 2026" },
  technique:    { name: "Théo Bauer",         role: "Régie · Audio",            event: "Masterclass Leadership",     date: "27 · 06 · 2026" },
  sponsor:      { name: "Atlas Group",        role: "Sponsor officiel",         event: "Gala INVORA · Édition I",    date: "22 · 11 · 2026" },
  partenaire:   { name: "Nordwave Studio",    role: "Partenaire stratégique",   event: "Forum Innovation Afrique",   date: "03 · 10 · 2026" },
  conferencier: { name: "Dr. Amélie Vidal",   role: "Keynote Speaker",          event: "Masterclass Leadership",     date: "27 · 06 · 2026" },
  formateur:    { name: "Jean-Paul Vasseur",  role: "Masterclass · Lead",       event: "Masterclass Leadership",     date: "27 · 06 · 2026" },
  jury:         { name: "Hon. Claire Aubert", role: "Présidente du jury",       event: "Prix Excellence Afrique",    date: "08 · 12 · 2026" },
  autorite:     { name: "M. le Préfet Garnier", role: "Représentant officiel",  event: "Cérémonie Officielle",       date: "01 · 07 · 2026" },
};

function genSerial(tier: Tier, idx: number) {
  const prefix = tier.slice(0, 3).toUpperCase();
  const n = (idx + 1).toString().padStart(4, "0");
  const block = Math.floor(Math.random() * 9000 + 1000);
  return `INV-${prefix}-${n}-${block}`;
}

function Index() {
  const [filter, setFilter] = useState<"all" | "premium" | "ops" | "media" | "official">("all");

  const groups: Record<string, Tier[]> = {
    premium: ["invite", "famille", "vip", "vvip", "participant"],
    media: ["presse", "photographe", "videaste"],
    ops: ["staff", "organisation", "scanner", "securite", "benevole", "technique"],
    official: ["sponsor", "partenaire", "conferencier", "formateur", "jury", "autorite"],
  };

  const visible: Tier[] = filter === "all" ? ALL_TIERS : groups[filter];

  return (
    <main style={{ minHeight: "100vh", padding: "32px 16px 80px" }}>
      <header style={{ maxWidth: 1200, margin: "0 auto 28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg,#f6d77a,#b9892f)",
            display: "grid", placeItems: "center",
            color: "#1a1c24", fontFamily: "var(--font-display)", fontWeight: 700,
          }}>I</div>
          <div>
            <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 22, letterSpacing: "0.3em" }}>
              INVORA
            </h1>
            <div style={{ fontSize: 10, letterSpacing: "0.3em", color: "var(--color-muted-foreground)" }}>
              ACCESS CARD LIBRARY · v1.0
            </div>
          </div>
        </div>

        <p style={{
          marginTop: 22, maxWidth: 640,
          fontSize: 14, lineHeight: 1.6, color: "var(--color-muted-foreground)",
        }}>
          Bibliothèque visuelle complète des cartes d'accès premium INVORA.
          Vingt identités distinctes — chacune avec son traitement graphique, sa hiérarchie,
          son foil signature et son langage QR.
        </p>

        <nav style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 8 }}>
          {[
            ["all", "Toutes"], ["premium", "Premium"], ["media", "Média"],
            ["ops", "Opérations"], ["official", "Officiel"],
          ].map(([k, label]) => (
            <button
              key={k}
              onClick={() => setFilter(k as typeof filter)}
              style={{
                padding: "8px 14px", borderRadius: 999,
                background: filter === k ? "var(--color-primary)" : "transparent",
                color: filter === k ? "var(--color-primary-foreground)" : "var(--color-foreground)",
                border: `1px solid ${filter === k ? "transparent" : "var(--color-border)"}`,
                fontSize: 11, letterSpacing: "0.18em", fontWeight: 600,
                cursor: "pointer", fontFamily: "var(--font-mono)",
                textTransform: "uppercase",
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <section style={{
        maxWidth: 1200, margin: "0 auto",
        display: "grid", gap: 28,
        gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
        justifyItems: "center",
      }}>
        {visible.map((tier, idx) => (
          <div key={tier} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <AccessCard
              tier={tier}
              name={SAMPLE[tier].name}
              role={SAMPLE[tier].role}
              serial={genSerial(tier, idx)}
              eventName={SAMPLE[tier].event}
              eventDate={SAMPLE[tier].date}
            />
            <div style={{ textAlign: "center" }}>
              <div style={{
                fontFamily: "var(--font-mono)", fontSize: 10,
                letterSpacing: "0.25em", color: "var(--color-muted-foreground)",
              }}>
                {TIERS[tier].sub.toUpperCase()}
              </div>
            </div>
          </div>
        ))}
      </section>

      <footer style={{
        maxWidth: 1200, margin: "60px auto 0", padding: "24px 0",
        borderTop: "1px solid var(--color-border)",
        display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12,
        fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.2em",
        color: "var(--color-muted-foreground)", textTransform: "uppercase",
      }}>
        <span>INVORA · Digital Access System</span>
        <span>20 tiers · QR · Device binding</span>
      </footer>
    </main>
  );
}
