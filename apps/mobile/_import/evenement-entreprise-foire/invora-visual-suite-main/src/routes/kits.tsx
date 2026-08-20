import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { KitEntry } from "@/kits/registry";

export const Route = createFileRoute("/kits")({
  head: () => ({
    meta: [
      { title: "INVORA — Kits visuels" },
      { name: "description", content: "Prévisualisation des 20 identités visuelles premium INVORA (entreprise · foire)." },
    ],
  }),
  component: KitsPage,
});

function KitsPage() {
  const [kits, setKits] = useState<KitEntry[] | null>(null);
  useEffect(() => {
    // Defer until client to avoid SSR issues with react-native-web.
    import("@/kits/registry").then((m) => setKits(m.KITS));
  }, []);

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900">
      <header className="mx-auto max-w-7xl px-8 pt-16 pb-10">
        <p className="text-xs tracking-[0.4em] text-neutral-500 font-semibold">INVORA · MARKETPLACE</p>
        <h1 className="mt-3 text-5xl font-bold tracking-tight">20 identités visuelles</h1>
        <p className="mt-2 text-neutral-600">Sous-catégories : Événement d'entreprise (10) · Foire (10). Photo obligatoire, palette dynamique, 1 layout par kit.</p>
      </header>

      {!kits && <div className="mx-auto max-w-7xl px-8 py-20 text-center text-neutral-500">Chargement…</div>}

      {kits && (
        <>
          <Section title="Événement d'entreprise" slug="entreprise" kits={kits.filter((k) => k.meta.categorySlug === "entreprise")} />
          <Section title="Foire" slug="foire" kits={kits.filter((k) => k.meta.categorySlug === "foire")} />
        </>
      )}
      <footer className="py-16 text-center text-xs text-neutral-500">INVORA — preview marketplace</footer>
    </div>
  );
}

function Section({ title, slug, kits }: { title: string; slug: string; kits: KitEntry[] }) {
  return (
    <section className="mx-auto max-w-7xl px-8 pb-16">
      <div className="flex items-baseline justify-between border-b border-neutral-300 pb-3 mb-8">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        <span className="text-xs tracking-[0.3em] text-neutral-500 font-semibold uppercase">{slug} · {kits.length} kits</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {kits.map((k) => (
          <KitCard key={k.meta.name} kit={k} />
        ))}
      </div>
    </section>
  );
}

function KitCard({ kit }: { kit: KitEntry }) {
  const { meta, Component, demo } = kit;
  // Card preview width target
  const CARD_W = 380;
  const scale = CARD_W / meta.width;
  const previewH = meta.height * scale;

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-neutral-200 flex flex-col">
      <div
        style={{ width: CARD_W, height: previewH, overflow: "hidden", background: "#0a0a0a" }}
        className="mx-auto"
      >
        <div style={{ width: meta.width, height: meta.height, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <Component {...demo} />
        </div>
      </div>
      <div className="p-5 flex-1 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg tracking-tight">{meta.label}</h3>
          <span className="text-[10px] tracking-[0.25em] uppercase font-bold text-neutral-500 bg-neutral-100 px-2 py-1 rounded">
            {meta.primarySupportKind}
          </span>
        </div>
        <p className="text-sm text-neutral-600 leading-snug">{meta.brief}</p>
        <div className="mt-2 flex items-center gap-2">
          {Object.values(meta.palette).slice(0, 5).map((hex, i) => (
            <span key={i} title={hex} style={{ background: hex }} className="inline-block w-5 h-5 rounded-full border border-neutral-300" />
          ))}
          <span className="ml-auto text-[10px] text-neutral-400">{meta.width}×{meta.height}</span>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-1">
          {meta.tags.map((t) => (
            <span key={t} className="text-[10px] uppercase tracking-wider text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded">{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
