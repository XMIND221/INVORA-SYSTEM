import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { kits } from "@/kits/registry";
import { FORMAT_DIMS } from "@/kits/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INVORA — Kits visuels événementiels" },
      { name: "description", content: "Marketplace de templates premium pour mariages, baptêmes et événements africains et internationaux." },
      { property: "og:title", content: "INVORA — Kits visuels" },
      { property: "og:description", content: "20 identités visuelles premium pour vos événements." },
    ],
  }),
  component: KitsGrid,
});

function KitsGrid() {
  const [filter, setFilter] = useState<"all" | "mariage" | "bapteme">("all");
  const filtered = useMemo(() => filter === "all" ? kits : kits.filter(k => k.meta.categorySlug === filter), [filter]);

  return (
    <div className="min-h-screen bg-[#0F0E0C] text-[#F5F1E8]">
      {/* hero */}
      <header className="px-10 pt-16 pb-10 border-b border-white/10">
        <div className="text-xs tracking-[0.4em] text-[#C9A14A]">INVORA · DESIGN STUDIO</div>
        <h1 className="mt-4 font-serif text-5xl md:text-6xl tracking-tight" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontStyle: "italic" }}>
          Identités visuelles premium
        </h1>
        <p className="mt-4 max-w-2xl text-base text-white/70">
          20 kits événementiels — mariages & baptêmes. Chaque kit : un layout unique, une photo dominante, une palette ajustable.
        </p>
        <nav className="mt-8 flex gap-2 text-xs tracking-widest">
          {(["all", "mariage", "bapteme"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 border transition ${filter === f ? "bg-[#C9A14A] text-black border-[#C9A14A]" : "border-white/20 text-white/70 hover:border-white/60"}`}
            >
              {f === "all" ? "TOUS · 20" : f === "mariage" ? "MARIAGE · 10" : "BAPTÊME · 10"}
            </button>
          ))}
        </nav>
      </header>

      <main className="px-10 py-12 grid gap-12 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map(({ meta, Component, demo }) => {
          const dims = FORMAT_DIMS[meta.primarySupportKind];
          // scale to fit a 320px wide preview
          const targetW = 320;
          const scale = targetW / dims.w;
          return (
            <article key={meta.name} className="group">
              <div
                className="relative overflow-hidden bg-black shadow-2xl ring-1 ring-white/10 transition group-hover:ring-[#C9A14A]/40"
                style={{ width: targetW, height: dims.h * scale }}
              >
                <div style={{ width: dims.w, height: dims.h, transform: `scale(${scale})`, transformOrigin: "top left" }}>
                  <Component {...demo} />
                </div>
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <h3 className="font-serif text-xl" style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}>{meta.label}</h3>
                <span className="text-[10px] tracking-widest text-[#C9A14A]">{meta.primarySupportKind.toUpperCase()}</span>
              </div>
              <p className="mt-1 text-xs text-white/50 leading-relaxed">{meta.brief}</p>
              <div className="mt-3 flex gap-1.5">
                {Object.entries(meta.palette).slice(0, 5).map(([k, c]) => (
                  <span key={k} title={k} className="block h-3 w-3 rounded-full ring-1 ring-white/20" style={{ background: c }} />
                ))}
                <span className="ml-auto text-[10px] text-white/40">{meta.categorySlug}</span>
              </div>
            </article>
          );
        })}
      </main>

      <footer className="px-10 py-12 border-t border-white/10 text-xs text-white/40 tracking-widest">
        INVORA · 20 KITS · {kits.length} LAYOUTS UNIQUES
      </footer>
    </div>
  );
}
