import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PhoneShell, Screen, SectionTitle } from "@/components/invora/PhoneShell";
import { access } from "@/lib/mock/invora";
import { Clock, IdCard, Mail, QrCode, Search, Ticket } from "lucide-react";

export const Route = createFileRoute("/access")({
  head: () => ({ meta: [{ title: "INVORA — Accès" }] }),
  component: AccessPage,
});

const tabs = [
  { id: "invitations", label: "Invitations", icon: Mail, items: access.invitations },
  { id: "tickets", label: "Billets", icon: Ticket, items: access.tickets },
  { id: "pass", label: "Pass", icon: IdCard, items: access.pass },
] as const;

function AccessPage() {
  const [tab, setTab] = useState<typeof tabs[number]["id"]>("invitations");
  const [q, setQ] = useState("");
  const current = tabs.find((t) => t.id === tab)!;
  const filtered = current.items.filter((i) => i.event.toLowerCase().includes(q.toLowerCase()));

  return (
    <PhoneShell>
      <Screen>
        <header className="pt-4">
          <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Centre personnel</div>
          <h1 className="text-[26px] font-semibold tracking-tight">Mes accès</h1>
        </header>

        <div className="mt-5 flex items-center gap-2 rounded-full border border-border bg-surface-2 px-3.5 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un accès…" className="min-w-0 flex-1 bg-transparent text-[13px] placeholder:text-muted-foreground focus:outline-none" />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-full bg-surface-2 p-1">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-[12px] transition-colors ${
              tab === t.id ? "bg-foreground text-background" : "text-muted-foreground"
            }`}>
              <t.icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-3">
          {filtered.length === 0 && (
            <div className="rounded-3xl border border-dashed border-border bg-surface-2/50 p-10 text-center">
              <div className="text-[13px] font-medium">Aucun accès</div>
              <div className="mt-1 text-[12px] text-muted-foreground">Vos {current.label.toLowerCase()} apparaîtront ici.</div>
            </div>
          )}
          {filtered.map((a) => (
            <div key={a.id} className="overflow-hidden rounded-3xl border border-border bg-surface-2">
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <span className="rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider" style={{ background: `${a.color}22`, color: a.color }}>{a.role}</span>
                  <div className="text-[11px] text-muted-foreground">{a.date}</div>
                </div>
                <div className="mt-3 text-[16px] font-semibold leading-tight">{a.event}</div>
                <div className="mt-1 text-[11px] text-muted-foreground">Présentez ce code à l'entrée</div>
              </div>
              <div className="flex items-center justify-between border-t border-border bg-surface-3/60 px-5 py-3">
                <div className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Clock className="h-3.5 w-3.5" /> Valide</div>
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-white text-black"><QrCode className="h-7 w-7" /></div>
              </div>
            </div>
          ))}
        </div>

        <SectionTitle eyebrow="Historique" title="Précédents accès" />
        <div className="space-y-1">
          {["Soirée fondation — 12 fév.","Marathon Paris — 7 avr.","Conférence design — 22 mai"].map((h) => (
            <div key={h} className="flex items-center justify-between rounded-xl px-2 py-2.5 text-[13px]">
              <span>{h}</span>
              <span className="text-[11px] text-muted-foreground">scanné</span>
            </div>
          ))}
        </div>
      </Screen>
    </PhoneShell>
  );
}
