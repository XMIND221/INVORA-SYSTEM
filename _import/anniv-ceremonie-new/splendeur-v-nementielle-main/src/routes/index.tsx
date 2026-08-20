import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { KITS, CATEGORIES, type KitEntry } from "@/lib/kits-registry";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INVORA — Kits visuels premium" },
      { name: "description", content: "20 identités visuelles événementielles premium pour anniversaires et cérémonies religieuses." },
      { property: "og:title", content: "INVORA — Kits visuels premium" },
      { property: "og:description", content: "20 identités visuelles événementielles premium pour anniversaires et cérémonies religieuses." },
    ],
  }),
  component: Index,
});

const PREVIEW_W = 320;

function KitCard({ kit }: { kit: KitEntry }) {
  const { Component, demo, format, meta } = kit;
  const scale = PREVIEW_W / format.w;
  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative overflow-hidden rounded-2xl ring-1 ring-black/10 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] bg-neutral-900"
        style={{ width: PREVIEW_W, height: format.h * scale }}
      >
        <div style={{ width: format.w, height: format.h, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <Component {...demo} />
        </div>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-base font-medium tracking-tight text-neutral-900">{meta.label}</h3>
        <span className="text-[10px] uppercase tracking-[0.18em] text-neutral-500">{meta.primarySupportKind} · {format.w}×{format.h}</span>
      </div>
      <p className="text-xs text-neutral-600 leading-relaxed">{meta.brief}</p>
      <div className="flex flex-wrap gap-1.5">
        {meta.tags.map((t) => (
          <span key={t} className="text-[10px] uppercase tracking-wider text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded">
            {t}
          </span>
        ))}
      </div>
      <div className="flex gap-1.5">
        {Object.values(meta.palette).map((c, i) => (
          <span key={i} className="w-4 h-4 rounded-full ring-1 ring-black/10" style={{ backgroundColor: c }} />
        ))}
      </div>
    </div>
  );
}

function Index() {
  const [active, setActive] = useState<string>("all");
  const filtered = useMemo(() => (active === "all" ? KITS : KITS.filter((k) => k.meta.categorySlug === active)), [active]);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="border-b border-neutral-200 bg-white/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-[1400px] mx-auto px-8 py-6 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.4em] text-neutral-500">INVORA</div>
            <h1 className="text-2xl font-medium tracking-tight">Kits visuels premium</h1>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setActive("all")}
              className={`px-3 py-1.5 text-xs uppercase tracking-wider rounded-full border ${active === "all" ? "bg-neutral-900 text-white border-neutral-900" : "border-neutral-300 text-neutral-700"}`}
            >
              Tous · {KITS.length}
            </button>
            {CATEGORIES.map((c) => {
              const count = KITS.filter((k) => k.meta.categorySlug === c.slug).length;
              return (
                <button
                  key={c.slug}
                  onClick={() => setActive(c.slug)}
                  className={`px-3 py-1.5 text-xs uppercase tracking-wider rounded-full border ${active === c.slug ? "bg-neutral-900 text-white border-neutral-900" : "border-neutral-300 text-neutral-700"}`}
                >
                  {c.label} · {count}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-8 py-12">
        {CATEGORIES.filter((c) => active === "all" || active === c.slug).map((c) => {
          const items = filtered.filter((k) => k.meta.categorySlug === c.slug);
          if (items.length === 0) return null;
          return (
            <section key={c.slug} className="mb-20">
              <div className="flex items-baseline justify-between mb-8">
                <h2 className="text-lg font-medium tracking-tight">{c.label}</h2>
                <span className="text-xs text-neutral-500">{items.length} kits</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-10 gap-y-14">
                {items.map((k) => (
                  <KitCard key={k.meta.name} kit={k} />
                ))}
              </div>
            </section>
          );
        })}
      </main>

      <footer className="border-t border-neutral-200 py-8 text-center text-xs text-neutral-500">
        INVORA · {KITS.length} identités visuelles · composants React Native, palettes & métadonnées JSON
      </footer>
    </div>
  );
}
