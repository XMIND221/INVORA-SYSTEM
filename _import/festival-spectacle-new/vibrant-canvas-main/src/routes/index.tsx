import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { KITS } from "@/kits/registry";
import { FORMATS } from "@/kits/types";
import { festivalDemo, spectacleDemo } from "@/kits/demo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INVORA — Identités Visuelles" },
      { name: "description", content: "20 kits visuels premium : Festival & Spectacle." },
    ],
  }),
  component: KitsGrid,
});

const CAT_LABELS: Record<string, string> = {
  festival: "FESTIVAL",
  spectacle: "SPECTACLE",
};

function KitsGrid() {
  const [filter, setFilter] = useState<"all" | "festival" | "spectacle">("all");

  const items = useMemo(() => {
    return KITS.filter((k) => filter === "all" || k.meta.categorySlug === filter).map((entry, idx) => {
      const fmt = FORMATS[entry.meta.primarySupportKind];
      const demo = entry.meta.categorySlug === "festival" ? festivalDemo(idx) : spectacleDemo(idx);
      const props = { ...demo, palette: entry.meta.palette };
      return { entry, fmt, props };
    });
  }, [filter]);

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#f5f5f5", padding: "48px 32px", fontFamily: "Space Grotesk, sans-serif" }}>
      <header style={{ maxWidth: 1400, margin: "0 auto 48px" }}>
        <p style={{ letterSpacing: 6, fontSize: 12, color: "#C9A24A", marginBottom: 16 }}>INVORA — IDENTITÉS VISUELLES</p>
        <h1 style={{ fontFamily: "Playfair Display, serif", fontSize: 72, lineHeight: 1, letterSpacing: -2, margin: 0 }}>
          20 kits premium <em style={{ color: "#E0531F" }}>marketplace</em>
        </h1>
        <p style={{ maxWidth: 720, marginTop: 18, fontSize: 16, opacity: 0.7, lineHeight: 1.6 }}>
          Composants React Native pilotés par <code style={{ color: "#C9A24A" }}>coverUri</code> + <code style={{ color: "#C9A24A" }}>palette</code>. Chaque kit utilise un format natif unique et une composition distincte.
        </p>
        <div style={{ display: "flex", gap: 8, marginTop: 28 }}>
          {(["all", "festival", "spectacle"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: "10px 18px",
                background: filter === f ? "#C9A24A" : "transparent",
                color: filter === f ? "#0a0a0a" : "#f5f5f5",
                border: "1px solid #C9A24A",
                cursor: "pointer",
                letterSpacing: 3,
                fontSize: 11,
                fontFamily: "Space Grotesk, sans-serif",
              }}
            >
              {f === "all" ? "TOUS (20)" : `${CAT_LABELS[f]} (${KITS.filter((k) => k.meta.categorySlug === f).length})`}
            </button>
          ))}
        </div>
      </header>

      <div style={{ maxWidth: 1400, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: 32 }}>
        {items.map(({ entry, fmt, props }) => {
          const { Component, meta } = entry;
          const scale = 360 / fmt.width;
          return (
            <article key={meta.name} style={{ background: "#111", borderRadius: 8, overflow: "hidden", border: "1px solid #222" }}>
              <div
                data-kit-preview
                data-kit-name={meta.name}
                style={{
                  width: 360,
                  height: fmt.height * scale,
                  overflow: "hidden",
                  background: meta.palette.surface,
                  position: "relative",
                }}
              >
                <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: fmt.width, height: fmt.height }}>
                  <Component {...props} />
                </div>
              </div>
              <div style={{ padding: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                  <h3 style={{ margin: 0, fontFamily: "Playfair Display, serif", fontSize: 22 }}>{meta.label}</h3>
                  <span style={{ color: "#C9A24A", fontSize: 10, letterSpacing: 3 }}>{meta.primarySupportKind.toUpperCase()}</span>
                </div>
                <p style={{ margin: "8px 0 12px", fontSize: 13, opacity: 0.65, lineHeight: 1.5 }}>{meta.brief}</p>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {meta.tags.map((t) => (
                    <span key={t} style={{ fontSize: 10, letterSpacing: 2, padding: "3px 8px", border: "1px solid #333", color: "#888" }}>{t.toUpperCase()}</span>
                  ))}
                </div>
                <p style={{ margin: "12px 0 0", fontSize: 10, letterSpacing: 2, color: "#555" }}>
                  {fmt.width}×{fmt.height} · {meta.photoComposition}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
