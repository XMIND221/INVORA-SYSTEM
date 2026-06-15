import { createFileRoute, Link } from "@tanstack/react-router";
import { PhoneShell, Screen, SectionTitle } from "@/components/invora/PhoneShell";
import { motherCards, activeMotherCardId, activity, alerts, access } from "@/lib/mock/invora";
import { ArrowUpRight, Bell, ChevronRight, Plus, Sparkles, Ticket } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INVORA — Accueil" },
      { name: "description", content: "Le système d'exploitation événementiel. Tout part de la Mother Card." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const active = motherCards.find((c) => c.id === activeMotherCardId)!;
  const hasCards = motherCards.length > 0;

  return (
    <PhoneShell>
      <Screen>
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 pt-4">
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Bonjour</div>
            <h1 className="truncate text-[26px] font-semibold tracking-tight">Alex</h1>
          </div>
          <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-surface-2 text-foreground" aria-label="Notifications">
            <Bell className="h-4 w-4" />
          </button>
        </header>

        {!hasCards ? (
          <EmptyHero />
        ) : (
          <>
            <NextActionCard active={active} />

            <SectionTitle eyebrow="Mother Card active" title={active.title} action={
              <Link to="/mother-cards/$id" params={{ id: active.id }} className="inline-flex items-center gap-1 text-[12px] text-muted-foreground">
                Hub <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            } />

            <ActiveCard />

            <SectionTitle eyebrow="Urgences" title="Alertes" />
            <div className="space-y-2">
              {alerts.map((a) => (
                <div key={a.id} className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2 px-4 py-3">
                  <span className={`h-2 w-2 rounded-full ${a.level === "warning" ? "bg-warning" : "bg-accent"}`} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium">{a.title}</div>
                    <div className="truncate text-[11px] text-muted-foreground">{a.hint}</div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                </div>
              ))}
            </div>

            <SectionTitle eyebrow="Mes accès" title="Récemment" action={
              <Link to="/access" className="inline-flex items-center gap-1 text-[12px] text-muted-foreground">
                Tout voir <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            } />
            <div className="-mx-5 overflow-x-auto px-5 pb-2">
              <div className="flex gap-3">
                {[...access.invitations, ...access.tickets].slice(0, 4).map((a) => (
                  <div key={a.id} className="w-[220px] shrink-0 rounded-2xl border border-border bg-surface-2 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="rounded-full px-2 py-0.5 text-[10px] font-medium" style={{ background: `${a.color}22`, color: a.color }}>{a.role}</span>
                      <Ticket className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="text-[13px] font-semibold leading-tight">{a.event}</div>
                    <div className="mt-1 text-[11px] text-muted-foreground">{a.date}</div>
                  </div>
                ))}
              </div>
            </div>

            <SectionTitle eyebrow="Flux" title="Activité récente" />
            <div className="space-y-1.5">
              {activity.slice(0, 5).map((a) => (
                <div key={a.id} className="flex items-start gap-3 rounded-xl px-2 py-2">
                  <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/40" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px]"><span className="font-medium">{a.actor}</span> <span className="text-muted-foreground">{a.action}</span></div>
                    <div className="truncate text-[11px] text-muted-foreground">{a.target} · {a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Screen>
    </PhoneShell>
  );
}

function NextActionCard({ active }: { active: typeof motherCards[number] }) {
  return (
    <div className="relative mt-5 overflow-hidden rounded-3xl border border-border-strong p-5"
      style={{ background: "var(--gradient-hero)" }}>
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-30 blur-3xl" style={{ background: active.accent }} />
      <div className="relative">
        <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Prochaine action</div>
        <div className="mt-1 text-[18px] font-semibold leading-snug text-balance">Brieffer l'équipe scan avant J-3</div>
        <div className="mt-1 text-[12px] text-muted-foreground">{active.title} · {active.city}</div>
        <div className="mt-4 flex items-center gap-2">
          <button className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-2 text-[12px] font-medium text-background">
            Planifier <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button className="rounded-full border border-border-strong px-3.5 py-2 text-[12px] text-foreground">Plus tard</button>
        </div>
      </div>
    </div>
  );
}

function ActiveCard() {
  const a = motherCards.find((c) => c.id === activeMotherCardId)!;
  return (
    <Link to="/mother-cards/$id" params={{ id: a.id }} className="block overflow-hidden rounded-3xl border border-border" style={{ background: a.cover }}>
      <div className="bg-black/35 p-5">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/80">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" /> Live
        </div>
        <h3 className="mt-2 text-[22px] font-semibold leading-tight text-white">{a.title}</h3>
        <div className="mt-1 text-[12px] text-white/75">{a.venue} · {a.city}</div>
        <div className="mt-5 grid grid-cols-3 gap-2">
          <Pill label="Billets" value={`${a.tickets.sold}/${a.tickets.capacity}`} />
          <Pill label="Scans" value={`${a.scans.done}`} />
          <Pill label="Revenus" value={`${Math.round(a.tickets.revenue / 1000)}k€`} />
        </div>
      </div>
    </Link>
  );
}

function Pill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white">
      <div className="text-[13px] font-semibold tabular-nums">{value}</div>
      <div className="text-[9px] uppercase tracking-wider text-white/65">{label}</div>
    </div>
  );
}

function EmptyHero() {
  return (
    <div className="mt-10 overflow-hidden rounded-3xl border border-border-strong p-8 text-center"
      style={{ background: "var(--gradient-hero)" }}>
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-foreground/10">
        <Sparkles className="h-5 w-5" />
      </div>
      <h2 className="mt-5 text-[22px] font-semibold tracking-tight text-balance">Tout part d'une Mother Card.</h2>
      <p className="mt-2 text-[13px] text-muted-foreground text-balance">Créez votre premier événement. INVORA orchestre invitations, billets, scans, équipe et revenus depuis un seul endroit.</p>
      <Link to="/mother-cards/create" className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2.5 text-[13px] font-medium text-background">
        <Plus className="h-4 w-4" /> Créer ma première Mother Card
      </Link>
    </div>
  );
}
