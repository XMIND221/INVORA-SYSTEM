import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ACCESS_CARDS, TICKET_CARDS } from "@/lib/invora/roles";
import { UNIVERSES, UNIVERSE_LIST } from "@/lib/invora/universes";
import type { UniverseId } from "@/lib/invora/types";
import { InvoraCard, buildModel } from "@/components/invora/cards/InvoraCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INVORA · Bibliothèque de cartes d'accès premium" },
      {
        name: "description",
        content:
          "Collection de cartes numériques événementielles INVORA : pass, badges et billets haut de gamme héritant de l'univers de chaque événement.",
      },
      { property: "og:title", content: "INVORA · Cartes d'accès premium" },
      {
        property: "og:description",
        content: "Pass, badges et billets numériques futuristes — un design unique par rôle et par événement.",
      },
    ],
  }),
  component: Showcase,
});

function Showcase() {
  const [universeId, setUniverseId] = useState<UniverseId>("business");
  const [filled, setFilled] = useState(true);
  const [mobile, setMobile] = useState(false);
  const universe = UNIVERSES[universeId];

  const accessModels = useMemo(
    () => ACCESS_CARDS.map((s) => buildModel(s, universe, filled)),
    [universe, filled],
  );
  const ticketModels = useMemo(
    () => TICKET_CARDS.map((s) => buildModel(s, universe, filled)),
    [universe, filled],
  );

  return (
    <main
      className="inv"
      style={{
        ["--inv-page-bg" as string]: "#0a0c10",
        minHeight: "100vh",
        background: "radial-gradient(140% 100% at 50% -10%, #14181f 0%, #0a0c10 55%, #07080b 100%)",
        color: "#eef2f7",
        fontFamily: "var(--font-body)",
        padding: "0 0 80px",
      }}
    >
      {/* En-tête */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          backdropFilter: "blur(14px)",
          background: "color-mix(in oklab, #0a0c10 78%, transparent)",
          borderBottom: "1px solid rgba(180,196,216,0.1)",
        }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "18px 24px", display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div className="inv-display" style={{ fontSize: 20, fontWeight: 700, letterSpacing: "0.34em" }}>
              INVORA
            </div>
            <div className="inv-mono" style={{ fontSize: 10, letterSpacing: "0.18em", color: "#8b97a6", marginTop: 4 }}>
              ACCESS CARD SYSTEM · {universe.label.toUpperCase()}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Toggle active={filled} onClick={() => setFilled(true)} label="Remplies" />
            <Toggle active={!filled} onClick={() => setFilled(false)} label="Vides" />
            <span style={{ width: 1, background: "rgba(180,196,216,0.16)", margin: "0 4px" }} />
            <Toggle active={!mobile} onClick={() => setMobile(false)} label="Desktop" />
            <Toggle active={mobile} onClick={() => setMobile(true)} label="Mobile" />
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px" }}>
        {/* Hero */}
        <section style={{ padding: "56px 0 28px" }}>
          <h1 className="inv-display" style={{ fontSize: "clamp(32px, 6vw, 60px)", fontWeight: 700, lineHeight: 1, letterSpacing: "-0.02em", maxWidth: 760 }}>
            Les cartes d'accès qui héritent de leur événement.
          </h1>
          <p style={{ color: "#9aa6b5", maxWidth: 620, marginTop: 18, fontSize: 16, lineHeight: 1.6 }}>
            Chaque rôle a sa propre forme, son architecture et sa personnalité. Choisissez un univers : toute la
            bibliothèque se réécrit instantanément — un pass VIP de mariage ne ressemble jamais à un pass VIP de
            concert.
          </p>
        </section>

        {/* Sélecteur d'univers */}
        <section style={{ display: "flex", flexWrap: "wrap", gap: 10, paddingBottom: 40 }}>
          {UNIVERSE_LIST.map((u) => (
            <button
              key={u.id}
              onClick={() => setUniverseId(u.id)}
              className="inv-tilt"
              style={{
                cursor: "pointer",
                textAlign: "left",
                padding: "12px 16px",
                borderRadius: 14,
                minWidth: 150,
                background: u.id === universeId ? u.bg : "rgba(255,255,255,0.03)",
                border: `1px solid ${u.id === universeId ? "color-mix(in oklab, " + u.accent + " 50%, transparent)" : "rgba(180,196,216,0.12)"}`,
                color: "#eef2f7",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: u.accent }} />
                <span className="inv-display" style={{ fontWeight: 600, fontSize: 14 }}>
                  {u.label}
                </span>
              </div>
              <div className="inv-mono" style={{ fontSize: 8.5, color: "#8b97a6", marginTop: 6, letterSpacing: "0.06em" }}>
                {u.mood}
              </div>
            </button>
          ))}
        </section>

        <Section title="Cartes d'accès & rôles" count={accessModels.length}>
          {accessModels.map((m) => (
            <CardCell key={m.spec.key} label={m.spec.label}>
              <InvoraCard model={m} mobile={mobile} />
            </CardCell>
          ))}
        </Section>

        <Section title="Billetterie" count={ticketModels.length}>
          {ticketModels.map((m) => (
            <CardCell key={m.spec.key} label={m.spec.label}>
              <InvoraCard model={m} mobile={mobile} />
            </CardCell>
          ))}
        </Section>

        <footer style={{ marginTop: 70, paddingTop: 24, borderTop: "1px solid rgba(180,196,216,0.1)", color: "#6f7a89", fontSize: 12 }} className="inv-mono">
          INVORA · 8 familles de formes · {ACCESS_CARDS.length + TICKET_CARDS.length} types × {UNIVERSE_LIST.length} univers ·
          composants prêts pour React & React Native (Expo).
        </footer>
      </div>
    </main>
  );
}

function Toggle({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="inv-mono"
      style={{
        cursor: "pointer",
        fontSize: 11,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        padding: "8px 14px",
        borderRadius: 10,
        border: "1px solid rgba(180,196,216,0.16)",
        background: active ? "#eef2f7" : "transparent",
        color: active ? "#0a0c10" : "#9aa6b5",
        fontWeight: active ? 700 : 500,
        transition: "all 0.2s ease",
      }}
    >
      {label}
    </button>
  );
}

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 56 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 26 }}>
        <h2 className="inv-display" style={{ fontSize: 22, fontWeight: 700 }}>
          {title}
        </h2>
        <span className="inv-mono" style={{ fontSize: 11, color: "#6f7a89" }}>
          {count.toString().padStart(2, "0")}
        </span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: 28,
          justifyItems: "center",
          alignItems: "start",
        }}
      >
        {children}
      </div>
    </section>
  );
}

function CardCell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, perspective: 1200 }}>
      {children}
      <span className="inv-mono" style={{ fontSize: 10, letterSpacing: "0.14em", color: "#6f7a89", textTransform: "uppercase" }}>
        {label}
      </span>
    </div>
  );
}
