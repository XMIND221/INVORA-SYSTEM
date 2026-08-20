import { createFileRoute, Link } from "@tanstack/react-router";
import { KITS } from "../kits/shared/registry";
import { FORMAT_DIMENSIONS } from "../kits/shared/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INVORA — Kits visuels premium" },
      { name: "description", content: "20 identités visuelles événementielles : anniversaires et cérémonies religieuses." },
    ],
  }),
  component: KitsGrid,
});

const CARD_W = 320;

function KitsGrid() {
  const byCategory: Record<string, typeof KITS> = {};
  for (const k of KITS) {
    (byCategory[k.meta.categorySlug] ||= []).push(k);
  }
  const labelFor: Record<string, string> = {
    anniversaire: "Anniversaire",
    ceremonie_religieuse: "Cérémonie religieuse",
  };

  return (
    <div style={{ background: "#0E0E12", minHeight: "100vh", color: "#F5F1E8", paddingBottom: 80 }}>
      <header style={{ padding: "56px 48px 32px", borderBottom: "1px solid #1F1F26" }}>
        <div style={{ fontFamily: "Inter, sans-serif", fontSize: 13, letterSpacing: 6, color: "#C8A24A", fontWeight: 700 }}>
          INVORA · KITS VISUELS
        </div>
        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 56, margin: "12px 0 8px", fontWeight: 500 }}>
          20 directions artistiques événementielles
        </h1>
        <p style={{ fontFamily: "Inter, sans-serif", color: "#A8A29A", maxWidth: 720, lineHeight: 1.5 }}>
          Chaque kit : composition unique, format natif fixe, palette tokenisée, photo de couverture dominante.
          Cliquez une carte pour voir le rendu en taille réelle.
        </p>
      </header>

      {Object.entries(byCategory).map(([cat, list]) => (
        <section key={cat} style={{ padding: "48px 48px 16px" }}>
          <div style={{
            display: "flex", alignItems: "baseline", gap: 16, marginBottom: 28,
            borderBottom: "1px solid #1F1F26", paddingBottom: 14,
          }}>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 36, fontWeight: 500, margin: 0 }}>
              {labelFor[cat] ?? cat}
            </h2>
            <span style={{ fontFamily: "Inter, sans-serif", color: "#6E6A60", letterSpacing: 3, fontSize: 12 }}>
              {list.length} KITS
            </span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 28 }}>
            {list.map((k) => {
              const { w, h } = FORMAT_DIMENSIONS[k.meta.primarySupportKind];
              const scale = CARD_W / w;
              const Comp = k.Component;
              return (
                <Link key={k.meta.name} to="/kits/$slug" params={{ slug: k.meta.name }}
                  style={{ textDecoration: "none", color: "inherit" }}>
                  <div style={{ width: CARD_W }}>
                    <div style={{
                      width: CARD_W, height: h * scale, overflow: "hidden",
                      background: "#15151B", border: "1px solid #25252D",
                      position: "relative",
                    }}>
                      <div style={{
                        position: "absolute", top: 0, left: 0,
                        width: w, height: h, transform: `scale(${scale})`, transformOrigin: "top left",
                      }}>
                        <Comp {...k.demo} palette={k.meta.palette} />
                      </div>
                    </div>
                    <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 500 }}>
                          {k.meta.label}
                        </div>
                        <div style={{ fontFamily: "Inter, sans-serif", fontSize: 11, color: "#8A857B", letterSpacing: 3, marginTop: 2 }}>
                          {k.meta.primarySupportKind.toUpperCase()} · {w}×{h}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 4 }}>
                        {[k.meta.palette.primary, k.meta.palette.accent, k.meta.palette.ink].map((col) => (
                          <div key={col} style={{ width: 14, height: 14, borderRadius: "50%", background: col, border: "1px solid #25252D" }} />
                        ))}
                      </div>
                    </div>
                    <div style={{ fontFamily: "Inter, sans-serif", fontSize: 12, color: "#6E6A60", marginTop: 6, lineHeight: 1.4 }}>
                      {k.meta.brief}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
