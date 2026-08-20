import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MobileShell } from "@/components/invora/MobileShell";
import { mockEvents } from "@/lib/invora-mock";
import { MotherCardPreview } from "@/components/invora/MotherCardPreview";
import { NavLink } from "@/components/invora/NavLink";
import { Link } from "@tanstack/react-router";
import { Search, Plus } from "lucide-react";
import { EmptyState } from "@/components/invora/States";
import { CtaButton } from "@/components/invora/CtaButton";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/evenements/")({
  head: () => ({ meta: [{ title: "Mother Cards — INVORA" }] }),
  component: Evenements,
});

const FILTERS = ["Tous", "Inviter", "Vendre", "Brouillon"] as const;

function Evenements() {
  const [q, setQ] = useState("");
  const [f, setF] = useState<(typeof FILTERS)[number]>("Tous");
  const list = mockEvents.filter((e) => {
    const matchQ = !q || e.title.toLowerCase().includes(q.toLowerCase());
    const matchF =
      f === "Tous" ? true
      : f === "Inviter" ? e.universe === "inviter"
      : f === "Vendre" ? e.universe === "vendre"
      : e.status === "draft";
    return matchQ && matchF;
  });
  return (
    <MobileShell showTabs>
      <header className="px-5 pt-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-3xl">Mother Cards</h1>
          <CtaButton to="/evenements/create/intent" variant="primary" size="sm">
            <Plus className="h-4 w-4" /> Créer
          </CtaButton>
        </div>
        <div className="mt-4 flex h-12 items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--card)] px-4">
          <Search className="h-4 w-4 text-[color:var(--muted-foreground)]" />
          <input
            value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher"
            className="flex-1 bg-transparent text-[14px] outline-none placeholder:text-[color:var(--muted-foreground)]"
          />
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-none">
          {FILTERS.map((it) => (
            <button
              key={it} onClick={() => setF(it)}
              className={cn(
                "press h-9 shrink-0 rounded-full border px-4 text-[13px]",
                f === it
                  ? "border-[color:var(--foreground)] bg-[color:var(--foreground)] text-[color:var(--background)]"
                  : "border-[color:var(--border-strong)] text-[color:var(--muted-foreground)]"
              )}
            >{it}</button>
          ))}
        </div>
      </header>

      <div className="space-y-4 px-5 pt-5 stagger">
        {list.length === 0 ? (
          <EmptyState
            title="Aucune Mother Card"
            hint="Créez votre première Mother Card pour démarrer."
            action={<CtaButton to="/evenements/create/intent" variant="inviter" size="md">Créer ma première Mother Card</CtaButton>}
          />
        ) : list.map((e) => (
          <NavLink key={e.id} to={`/evenements/${e.id}`} className="press block">
            <MotherCardPreview event={e} size="md" />
          </NavLink>
        ))}
      </div>
    </MobileShell>
  );
}
