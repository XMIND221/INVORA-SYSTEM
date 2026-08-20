import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { KITS, type KitEntry } from "@/kits/registry";
import { FORMATS } from "@/kits/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INVORA — Marketplace de Kits Visuels Événementiels" },
      {
        name: "description",
        content:
          "20 identités visuelles premium INVORA, photo dominante et palette ajustable, pour conférences et séminaires africains et internationaux.",
      },
      { property: "og:title", content: "INVORA — Kits Visuels Premium" },
      { property: "og:description", content: "Marketplace d'identités événementielles photo-first." },
    ],
  }),
  component: Index,
});

const CATS: Array<{ slug: "conference" | "seminaire"; label: string; tagline: string }> = [
  { slug: "conference", label: "Conférence", tagline: "Inviter et vendre — kits pro neutres et crédibles." },
  { slug: "seminaire", label: "Séminaire", tagline: "Inviter, retraite, atelier fermé — premium intime." },
];

function Index() {
  const [activeCat, setActiveCat] = useState<"conference" | "seminaire" | "all">("all");
  const visible = useMemo(
    () => (activeCat === "all" ? KITS : KITS.filter((k) => k.meta.categorySlug === activeCat)),
    [activeCat],
  );

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F4F1EA]">
      <header className="border-b border-white/10 px-10 py-8">
        <div className="flex items-end justify-between flex-wrap gap-6">
          <div>
            <div className="text-xs tracking-[0.4em] text-[#C8A24B] font-bold">INVORA · KIT FACTORY</div>
            <h1 className="text-4xl md:text-5xl font-semibold mt-3 tracking-tight">
              Marketplace de kits visuels événementiels
            </h1>
            <p className="text-white/60 mt-3 max-w-2xl">
              20 directions artistiques uniques. Photo de couverture toujours dominante. Palette pilotée par les props,
              composant React Native pur, exporté au format natif du support.
            </p>
          </div>
          <nav className="flex gap-2">
            {(["all", "conference", "seminaire"] as const).map((c) => (
              <button
                key={c}
                onClick={() => setActiveCat(c)}
                className={`px-4 py-2 text-xs tracking-[0.25em] font-bold uppercase border transition ${
                  activeCat === c
                    ? "bg-[#C8A24B] text-[#0B0E14] border-[#C8A24B]"
                    : "border-white/20 text-white/70 hover:border-white/60"
                }`}
              >
                {c === "all" ? "Tous (20)" : c}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {CATS.filter((c) => activeCat === "all" || c.slug === activeCat).map((cat) => {
        const list = visible.filter((k) => k.meta.categorySlug === cat.slug);
        if (list.length === 0) return null;
        return (
          <section key={cat.slug} className="px-10 py-12 border-b border-white/5">
            <div className="flex items-baseline justify-between mb-8 flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-semibold">{cat.label}</h2>
                <p className="text-white/50 text-sm mt-1">{cat.tagline}</p>
              </div>
              <div className="text-xs tracking-[0.3em] text-white/40">{list.length} KITS</div>
            </div>
            <div className="grid gap-10 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
              {list.map((kit) => (
                <KitCard key={kit.meta.name} kit={kit} />
              ))}
            </div>
          </section>
        );
      })}

      <footer className="px-10 py-10 text-xs text-white/40 tracking-[0.2em]">
        © INVORA · Kits exportables — chaque template est un composant React Native pur dans <code className="text-[#C8A24B]">src/kits/{"{slug}/{kit}"}</code>.
      </footer>
    </div>
  );
}

function KitCard({ kit }: { kit: KitEntry }) {
  const { Component, meta, demo } = kit;
  const fmt = FORMATS[meta.primarySupportKind];
  // Render zone width ~ 380px on card; scale to fit.
  const TARGET = 380;
  const scale = TARGET / fmt.width;
  const scaledH = fmt.height * scale;

  return (
    <article className="group">
      <div
        className="relative bg-[#11151C] border border-white/10 overflow-hidden"
        style={{ width: TARGET, height: scaledH }}
      >
        <div
          style={{
            width: fmt.width,
            height: fmt.height,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            position: "absolute",
            top: 0,
            left: 0,
          }}
        >
          <Component {...demo} />
        </div>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <div className="text-[10px] tracking-[0.35em] text-[#C8A24B] font-bold uppercase">
            {meta.primarySupportKind} · {fmt.width}×{fmt.height}
          </div>
          <h3 className="text-lg font-semibold mt-1">{meta.label}</h3>
          <p className="text-white/55 text-sm mt-1 leading-relaxed">{meta.brief}</p>
        </div>
        <div className="flex gap-1 shrink-0">
          {Object.entries(meta.palette).map(([k, v]) => (
            <span
              key={k}
              title={`${k} ${v}`}
              className="w-4 h-4 border border-white/20"
              style={{ background: v }}
            />
          ))}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {meta.tags.map((t) => (
          <span key={t} className="text-[10px] uppercase tracking-widest px-2 py-1 border border-white/15 text-white/55">
            {t}
          </span>
        ))}
      </div>
    </article>
  );
}
