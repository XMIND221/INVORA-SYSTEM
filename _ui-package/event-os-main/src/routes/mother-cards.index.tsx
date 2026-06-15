import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PhoneShell, Screen } from "@/components/invora/PhoneShell";
import { MotherCardItem } from "@/components/invora/MotherCardItem";
import { motherCards } from "@/lib/mock/invora";
import { Plus, Search, SlidersHorizontal } from "lucide-react";

export const Route = createFileRoute("/mother-cards/")({
  head: () => ({ meta: [{ title: "INVORA — Mother Cards" }] }),
  component: MotherCardsList,
});

const filters = ["Toutes", "Actives", "Live", "Brouillons", "Terminées"] as const;
type Filter = (typeof filters)[number];
const sorts = ["Date", "Progression", "Revenus"] as const;
type Sort = (typeof sorts)[number];

function MotherCardsList() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("Toutes");
  const [sort, setSort] = useState<Sort>("Date");

  const list = useMemo(() => {
    let l = motherCards.filter((c) => c.title.toLowerCase().includes(q.toLowerCase()) || c.city.toLowerCase().includes(q.toLowerCase()));
    if (filter === "Actives") l = l.filter((c) => c.status === "active");
    if (filter === "Live") l = l.filter((c) => c.status === "live");
    if (filter === "Brouillons") l = l.filter((c) => c.status === "draft");
    if (filter === "Terminées") l = l.filter((c) => c.status === "ended");
    if (sort === "Date") l = [...l].sort((a, b) => +new Date(a.date) - +new Date(b.date));
    if (sort === "Progression") l = [...l].sort((a, b) => b.progress - a.progress);
    if (sort === "Revenus") l = [...l].sort((a, b) => b.tickets.revenue - a.tickets.revenue);
    return l;
  }, [q, filter, sort]);

  return (
    <PhoneShell>
      <Screen>
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 pt-4">
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Bibliothèque</div>
            <h1 className="truncate text-[26px] font-semibold tracking-tight">Mother Cards</h1>
          </div>
          <Link to="/mother-cards/create" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-foreground text-background" aria-label="Créer">
            <Plus className="h-4 w-4" />
          </Link>
        </header>

        <div className="mt-5 flex items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-surface-2 px-3.5 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher un événement, ville…"
              className="min-w-0 flex-1 bg-transparent text-[13px] placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border bg-surface-2" aria-label="Filtres">
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>

        <div className="-mx-5 mt-4 overflow-x-auto px-5">
          <div className="flex gap-2">
            {filters.map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] transition-colors ${
                  filter === f ? "border-foreground bg-foreground text-background" : "border-border bg-surface-2 text-muted-foreground"
                }`}>{f}</button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{list.length} événement{list.length > 1 ? "s" : ""}</span>
          <div className="flex items-center gap-1">
            <span>Tri:</span>
            {sorts.map((s) => (
              <button key={s} onClick={() => setSort(s)} className={`rounded-full px-2 py-0.5 ${sort === s ? "bg-surface-3 text-foreground" : ""}`}>{s}</button>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-4">
          {list.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-surface-2/50 p-10 text-center">
              <div className="text-[13px] font-medium">Aucun résultat</div>
              <div className="mt-1 text-[12px] text-muted-foreground">Essayez un autre filtre ou créez un nouvel événement.</div>
            </div>
          ) : list.map((c) => <MotherCardItem key={c.id} card={c} />)}
        </div>
      </Screen>
    </PhoneShell>
  );
}
