import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CreateStudioShell } from "@/components/invora/CreateStudioShell";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { SurfaceCard } from "@/components/invora/Primitives";

export const Route = createFileRoute("/evenements/create/participants")({
  head: () => ({ meta: [{ title: "Accès — INVORA" }] }),
  component: CreateParticipants,
});

function CreateParticipants() {
  const navigate = useNavigate();
  const [universe] = useState<"inviter" | "vendre">("inviter");
  const [items, setItems] = useState(
    universe === "inviter"
      ? [{ name: "VIP", quota: 20 }, { name: "Standard", quota: 20 }]
      : [{ name: "Standard", quota: 100, price: 25000 }] as any
  );
  return (
    <CreateStudioShell
      step={4} back="/evenements/create/essentiel"
      footer={
        <button
          onClick={() => navigate({ to: "/evenements/create/publish" })}
          className="press h-14 w-full rounded-full bg-[color:var(--foreground)] text-[color:var(--background)] font-semibold"
        >
          Continuer
        </button>
      }
    >
      <h1 className="font-display text-3xl">{universe === "inviter" ? "Types d'accès" : "Types de billets"}</h1>
      <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">
        {universe === "inviter" ? "Définissez vos catégories d'invités." : "Définissez vos billets et tarifs."}
      </p>
      <div className="mt-5 space-y-3">
        {items.map((it: any, i: number) => (
          <SurfaceCard key={i}>
            <div className="flex items-center justify-between gap-2">
              <input
                defaultValue={it.name}
                onBlur={(e) => { const c = [...items]; c[i].name = e.target.value; setItems(c); }}
                className="flex-1 bg-transparent text-[15px] font-semibold outline-none"
              />
              <button onClick={() => setItems(items.filter((_: any, idx: number) => idx !== i))}>
                <Trash2 className="h-4 w-4 text-[color:var(--muted-foreground)]" />
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
              <label className="flex flex-col gap-1">
                <span className="text-[color:var(--muted-foreground)]">Quota</span>
                <input
                  type="number" defaultValue={it.quota}
                  onBlur={(e) => { const c = [...items]; c[i].quota = +e.target.value; setItems(c); }}
                  className="h-10 rounded-lg bg-[color:var(--surface-2)] px-2 outline-none"
                />
              </label>
              {universe === "vendre" && (
                <label className="flex flex-col gap-1">
                  <span className="text-[color:var(--muted-foreground)]">Prix (FCFA)</span>
                  <input
                    type="number" defaultValue={it.price}
                    onBlur={(e) => { const c = [...items]; c[i].price = +e.target.value; setItems(c); }}
                    className="h-10 rounded-lg bg-[color:var(--surface-2)] px-2 outline-none"
                  />
                </label>
              )}
            </div>
          </SurfaceCard>
        ))}
        <button
          onClick={() => setItems([...items, { name: "Nouveau", quota: 10, price: 10000 }])}
          className="press flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[color:var(--border-strong)] text-sm text-[color:var(--muted-foreground)]"
        >
          <Plus className="h-4 w-4" /> Ajouter
        </button>
      </div>
    </CreateStudioShell>
  );
}
