import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PhoneShell, Screen, SectionTitle } from "@/components/invora/PhoneShell";
import {
  motherCards, activity, checklist, invitationTiers, ticketTypes,
  participants, team, partners, revenueBreakdown, revenueSeries,
} from "@/lib/mock/invora";
import {
  ArrowLeft, ArrowUpRight, BadgeCheck, CalendarClock, Camera, Check,
  ChevronRight, Cog, CreditCard, Download, IdCard, Image as ImageIcon,
  Mail, Megaphone, MoreHorizontal, Plus, QrCode, Share2, ShieldCheck,
  Sparkles, Ticket, TrendingUp, Users, X,
} from "lucide-react";

export const Route = createFileRoute("/mother-cards/$id")({
  head: ({ params }) => ({ meta: [{ title: `INVORA — ${params.id}` }] }),
  loader: ({ params }) => {
    const card = motherCards.find((c) => c.id === params.id);
    if (!card) throw notFound();
    return { card };
  },
  notFoundComponent: () => (
    <PhoneShell><Screen>
      <div className="py-20 text-center">
        <div className="text-[14px] font-medium">Mother Card introuvable</div>
        <Link to="/mother-cards" className="mt-3 inline-block text-[12px] text-accent">Retour à la bibliothèque</Link>
      </div>
    </Screen></PhoneShell>
  ),
  errorComponent: ({ error }) => (
    <PhoneShell><Screen><div className="py-20 text-center text-[13px] text-destructive">{error.message}</div></Screen></PhoneShell>
  ),
  component: HubPage,
});

const sections = [
  { id: "overview", label: "Aperçu", icon: Sparkles },
  { id: "invitations", label: "Invitations", icon: Mail },
  { id: "tickets", label: "Billets", icon: Ticket },
  { id: "badges", label: "Badges", icon: BadgeCheck },
  { id: "pass", label: "Pass", icon: IdCard },
  { id: "participants", label: "Participants", icon: Users },
  { id: "team", label: "Équipe", icon: Users },
  { id: "scanner", label: "Scanner", icon: QrCode },
  { id: "partners", label: "Partenaires", icon: Megaphone },
  { id: "revenue", label: "Revenus", icon: CreditCard },
  { id: "stats", label: "Statistiques", icon: TrendingUp },
  { id: "supports", label: "Supports", icon: ImageIcon },
  { id: "settings", label: "Paramètres", icon: Cog },
] as const;
type SectionId = (typeof sections)[number]["id"];

function HubPage() {
  const { card } = Route.useLoaderData();
  const navigate = useNavigate();
  const [section, setSection] = useState<SectionId>("overview");

  return (
    <PhoneShell>
      <div className="relative">
        <div className="h-56 w-full" style={{ background: card.cover }}>
          <div className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-black/40 via-transparent to-background" />
          <div className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-5 pt-4">
            <button onClick={() => navigate({ to: "/mother-cards" })} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/35 text-white backdrop-blur">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0 text-center">
              <div className="text-[10px] uppercase tracking-[0.18em] text-white/80">Hub</div>
              <div className="truncate text-[13px] font-medium text-white">{card.category}</div>
            </div>
            <button className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/35 text-white backdrop-blur">
              <Share2 className="h-4 w-4" />
            </button>
          </div>

          <div className="absolute bottom-3 left-5 right-5">
            <h1 className="text-[24px] font-semibold leading-tight text-white text-balance">{card.title}</h1>
            <div className="mt-1 text-[12px] text-white/80">{card.venue} · {card.city} · {new Date(card.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}</div>
          </div>
        </div>

        <div className="sticky top-0 z-20 -mt-2 border-b border-border bg-background/85 backdrop-blur-xl">
          <div className="-mx-0 overflow-x-auto px-3 py-2">
            <div className="flex gap-1.5">
              {sections.map((s) => (
                <button key={s.id} onClick={() => setSection(s.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] transition-colors ${
                    section === s.id ? "bg-foreground text-background" : "bg-surface-2 text-muted-foreground"
                  }`}>
                  <s.icon className="h-3.5 w-3.5" />
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Screen>
          {section === "overview" && <Overview card={card} />}
          {section === "invitations" && <Invitations />}
          {section === "tickets" && <Tickets />}
          {section === "badges" && <Badges accent={card.accent} title={card.title} />}
          {section === "pass" && <Pass card={card} />}
          {section === "participants" && <Participants />}
          {section === "team" && <Team />}
          {section === "scanner" && <Scanner />}
          {section === "partners" && <Partners />}
          {section === "revenue" && <Revenue />}
          {section === "stats" && <Stats />}
          {section === "supports" && <Supports accent={card.accent} />}
          {section === "settings" && <Settings />}
        </Screen>
      </div>
    </PhoneShell>
  );
}

/* ───────── Sections ───────── */

function Overview({ card }: { card: typeof motherCards[number] }) {
  const done = checklist.filter((c) => c.done).length;
  return (
    <>
      <div className="mt-4 rounded-3xl border border-border bg-surface-2 p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Progression</div>
            <div className="text-[22px] font-semibold tabular-nums">{card.progress}%</div>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-surface-3 px-3 py-1.5 text-[11px]">
            <CalendarClock className="h-3.5 w-3.5" /> J-{daysTo(card.date)}
          </div>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-3">
          <div className="h-full rounded-full" style={{ width: `${card.progress}%`, background: card.accent }} />
        </div>
      </div>

      <div className="mt-4 rounded-3xl border border-border-strong p-5" style={{ background: "var(--gradient-hero)" }}>
        <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Prochaine action</div>
        <div className="mt-1 text-[16px] font-semibold leading-snug text-balance">Briefer l'équipe scan & valider plan de salle</div>
        <button className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-2 text-[12px] font-medium text-background">
          Planifier <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <SectionTitle eyebrow="Checklist" title={`${done}/${checklist.length} étapes`} />
      <div className="space-y-1.5">
        {checklist.map((c) => (
          <div key={c.id} className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 px-4 py-3">
            <div className={`grid h-5 w-5 place-items-center rounded-full border ${c.done ? "border-success bg-success/15 text-success" : "border-border"}`}>
              {c.done && <Check className="h-3 w-3" />}
            </div>
            <div className="flex-1 text-[13px]">{c.label}</div>
          </div>
        ))}
      </div>

      <SectionTitle eyebrow="Résumés" title="Tableau de bord" />
      <div className="grid grid-cols-2 gap-3">
        <SummaryCard label="Revenus" value={`${(card.tickets.revenue / 1000).toFixed(1)}k€`} sub="+12% vs prévision" />
        <SummaryCard label="Invitations" value={`${card.guests.confirmed}/${card.guests.invited || "—"}`} sub={card.guests.invited ? `${card.guests.declined} refus` : "Mode vente"} />
        <SummaryCard label="Scans" value={`${card.scans.done}`} sub={`sur ${card.scans.total}`} />
        <SummaryCard label="Participants" value={`${participants.activated}`} sub={`${participants.scanned} scannés`} />
      </div>

      <SectionTitle eyebrow="Activité" title="Flux récent" />
      <div className="space-y-1">
        {activity.slice(0, 4).map((a) => (
          <div key={a.id} className="flex items-start gap-3 rounded-xl px-2 py-2">
            <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/40" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px]"><span className="font-medium">{a.actor}</span> <span className="text-muted-foreground">{a.action}</span></div>
              <div className="truncate text-[11px] text-muted-foreground">{a.time}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function SummaryCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface-2 p-4">
      <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="mt-1 text-[18px] font-semibold tabular-nums">{value}</div>
      <div className="mt-0.5 text-[11px] text-muted-foreground">{sub}</div>
    </div>
  );
}

function Invitations() {
  return (
    <>
      <ActionBar primary="Créer une catégorie" />
      <div className="mt-4 space-y-2">
        {invitationTiers.map((t) => (
          <div key={t.id} className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.color }} />
            <div className="flex-1">
              <div className="text-[13px] font-medium">{t.name}</div>
              <div className="text-[11px] text-muted-foreground">Modèle prêt · distribution active</div>
            </div>
            <div className="text-right">
              <div className="text-[14px] font-semibold tabular-nums">{t.count}</div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">envoyées</div>
            </div>
            <button className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground"><MoreHorizontal className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </>
  );
}

function Tickets() {
  return (
    <>
      <ActionBar primary="Nouveau billet" />
      <div className="mt-4 space-y-2">
        {ticketTypes.map((t) => {
          const left = t.capacity - t.sold;
          const pct = Math.round((t.sold / t.capacity) * 100);
          return (
            <div key={t.id} className="rounded-2xl border border-border bg-surface-2 p-4">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-semibold">{t.name}</div>
                  <div className="text-[11px] text-muted-foreground">{t.price}€ · {t.capacity} places</div>
                </div>
                <div className="text-right">
                  <div className="text-[14px] font-semibold tabular-nums">{t.sold}</div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">vendus · {left} restants</div>
                </div>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
                <div className="h-full bg-foreground" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Badges({ accent, title }: { accent: string; title: string }) {
  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      {["VIP","Standard","Staff","Presse"].map((role, i) => (
        <div key={role} className="overflow-hidden rounded-2xl border border-border bg-surface-2">
          <div className="h-24 w-full" style={{ background: `linear-gradient(135deg, ${accent}, #111)` }} />
          <div className="p-3">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Badge {i + 1}</div>
            <div className="text-[13px] font-semibold">{role}</div>
            <div className="mt-1 truncate text-[10px] text-muted-foreground">{title}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Pass({ card }: { card: typeof motherCards[number] }) {
  return (
    <div className="mt-5 space-y-3">
      {["Alex Moreau","Camille V.","Hugo B."].map((n, i) => (
        <div key={n} className="overflow-hidden rounded-3xl border border-border-strong" style={{ background: card.cover }}>
          <div className="flex items-center justify-between bg-black/35 p-5">
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-white/80">{["VIP","Speaker","Staff"][i]} Pass</div>
              <div className="mt-1 text-[17px] font-semibold text-white">{n}</div>
              <div className="text-[11px] text-white/70">{card.title}</div>
            </div>
            <div className="grid h-16 w-16 place-items-center rounded-xl bg-white text-black">
              <QrCode className="h-10 w-10" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Participants() {
  const items = [
    { k: "Créés", v: participants.created },
    { k: "Distribués", v: participants.distributed },
    { k: "Activés", v: participants.activated },
    { k: "Scannés", v: participants.scanned },
    { k: "Restants", v: participants.remaining },
  ];
  return (
    <div className="mt-5 space-y-2">
      {items.map((i) => (
        <div key={i.k} className="flex items-center justify-between rounded-2xl border border-border bg-surface-2 px-4 py-3.5">
          <div className="text-[13px]">{i.k}</div>
          <div className="text-[16px] font-semibold tabular-nums">{i.v.toLocaleString("fr-FR")}</div>
        </div>
      ))}
    </div>
  );
}

function Team() {
  return (
    <>
      <ActionBar primary="Inviter un membre" />
      <div className="mt-4 space-y-2">
        {team.map((m) => (
          <div key={m.id} className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2 px-4 py-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-3 text-[12px] font-semibold">{m.initials}</div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium">{m.name}</div>
              <div className="truncate text-[11px] text-muted-foreground">{m.role}</div>
            </div>
            <ShieldCheck className="h-4 w-4 text-success" />
          </div>
        ))}
      </div>
    </>
  );
}

function Scanner() {
  const [last, setLast] = useState<{ type: "ok" | "dup" | "ko"; name: string } | null>(null);
  const sim = (t: "ok" | "dup" | "ko") => setLast({ type: t, name: ["Marie L.","Antoine K.","Inconnu"][t === "ok" ? 0 : t === "dup" ? 1 : 2] });
  return (
    <div className="mt-5 space-y-4">
      <div className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-3xl border border-border-strong bg-black">
        <Camera className="h-10 w-10 text-white/50" />
        <div className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-white/70" />
        <div className="absolute bottom-3 left-3 right-3 rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-[11px] text-white/80 backdrop-blur">
          Pointez vers un QR code · scan continu activé
        </div>
      </div>

      {last && (
        <div className={`flex items-center gap-3 rounded-2xl border p-4 ${
          last.type === "ok" ? "border-success/40 bg-success/10" :
          last.type === "dup" ? "border-warning/40 bg-warning/10" :
          "border-destructive/40 bg-destructive/10"
        }`}>
          <div className={`grid h-9 w-9 place-items-center rounded-full ${
            last.type === "ok" ? "bg-success text-background" :
            last.type === "dup" ? "bg-warning text-background" : "bg-destructive text-background"
          }`}>{last.type === "ok" ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}</div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold">{last.type === "ok" ? "Accès validé" : last.type === "dup" ? "Déjà scanné" : "Accès refusé"}</div>
            <div className="truncate text-[11px] text-muted-foreground">{last.name} · {new Date().toLocaleTimeString("fr-FR")}</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        <button onClick={() => sim("ok")} className="rounded-full bg-success/15 py-2 text-[12px] font-medium text-success">Simuler ✓</button>
        <button onClick={() => sim("dup")} className="rounded-full bg-warning/15 py-2 text-[12px] font-medium text-warning">Doublon</button>
        <button onClick={() => sim("ko")} className="rounded-full bg-destructive/15 py-2 text-[12px] font-medium text-destructive">Refus</button>
      </div>
    </div>
  );
}

function Partners() {
  return (
    <>
      <ActionBar primary="Nouvelle campagne" />
      <div className="mt-4 space-y-2">
        {partners.map((p) => (
          <div key={p.id} className="rounded-2xl border border-border bg-surface-2 p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <div className="truncate text-[14px] font-semibold">{p.name}</div>
                <div className="text-[11px] text-muted-foreground">{p.type} · {p.commission}% commission</div>
              </div>
              <div className="text-right">
                <div className="text-[14px] font-semibold tabular-nums">{p.sales}</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">ventes</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function Revenue() {
  const total = revenueBreakdown.reduce((s, r) => s + r.amount, 0);
  return (
    <>
      <div className="mt-5 rounded-3xl border border-border-strong p-5" style={{ background: "var(--gradient-hero)" }}>
        <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Revenus totaux</div>
        <div className="mt-1 text-[30px] font-semibold tracking-tight tabular-nums">{total.toLocaleString("fr-FR")} €</div>
        <div className="mt-1 inline-flex items-center gap-1 text-[12px] text-success">
          <ArrowUpRight className="h-3.5 w-3.5" /> +18.4% cette semaine
        </div>
      </div>
      <SectionTitle eyebrow="Répartition" title="Sources de revenus" />
      <div className="space-y-2">
        {revenueBreakdown.map((r) => {
          const pct = Math.round((r.amount / total) * 100);
          return (
            <div key={r.id} className="rounded-2xl border border-border bg-surface-2 p-4">
              <div className="flex items-center justify-between">
                <div className="text-[13px] font-medium">{r.label}</div>
                <div className="text-[13px] font-semibold tabular-nums">{r.amount.toLocaleString("fr-FR")} €</div>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
                <div className="h-full bg-foreground" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Stats() {
  const max = Math.max(...revenueSeries);
  return (
    <>
      <SectionTitle eyebrow="14 derniers jours" title="Conversion ventes" />
      <div className="rounded-3xl border border-border bg-surface-2 p-5">
        <div className="flex h-32 items-end gap-1.5">
          {revenueSeries.map((v, i) => (
            <div key={i} className="flex-1 rounded-t-md bg-foreground/80" style={{ height: `${(v / max) * 100}%` }} />
          ))}
        </div>
        <div className="mt-3 flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
          <span>J-14</span><span>J-7</span><span>Aujourd'hui</span>
        </div>
      </div>
      <SectionTitle eyebrow="Audience" title="Provenance" />
      <div className="space-y-2">
        {[
          { k: "Direct", v: 42 }, { k: "Instagram", v: 28 }, { k: "Email", v: 18 }, { k: "Partenaires", v: 12 },
        ].map((r) => (
          <div key={r.k} className="rounded-2xl border border-border bg-surface-2 p-4">
            <div className="flex items-center justify-between">
              <div className="text-[13px]">{r.k}</div>
              <div className="text-[13px] font-semibold tabular-nums">{r.v}%</div>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
              <div className="h-full bg-foreground" style={{ width: `${r.v}%` }} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function Supports({ accent }: { accent: string }) {
  const items = ["Invitation","Billet","Badge","Pass","Affiche","Story","Post","WhatsApp","Facebook","LinkedIn","Media Kit"];
  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      {items.map((it) => (
        <div key={it} className="overflow-hidden rounded-2xl border border-border bg-surface-2">
          <div className="h-24 w-full" style={{ background: `linear-gradient(135deg, ${accent}55, #111)` }} />
          <div className="p-3">
            <div className="text-[13px] font-semibold">{it}</div>
            <div className="mt-2 flex items-center gap-1.5">
              <button className="rounded-full bg-surface-3 px-2 py-1 text-[10px]">Prévisualiser</button>
              <button className="grid h-6 w-6 place-items-center rounded-full bg-surface-3"><Download className="h-3 w-3" /></button>
              <button className="grid h-6 w-6 place-items-center rounded-full bg-surface-3"><Share2 className="h-3 w-3" /></button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Settings() {
  return (
    <div className="mt-5 space-y-2">
      {[
        "Identité de l'événement","Date & horaires","Lieu & accès","Billetterie",
        "RSVP & invitations","Notifications","Équipe & permissions","Confidentialité",
        "Exporter les données","Archiver l'événement",
      ].map((s) => (
        <button key={s} className="flex w-full items-center justify-between rounded-2xl border border-border bg-surface-2 px-4 py-3.5">
          <span className="text-[13px]">{s}</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
      ))}
    </div>
  );
}

function ActionBar({ primary }: { primary: string }) {
  return (
    <div className="mt-5 flex items-center gap-2">
      <button className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground py-2.5 text-[12px] font-medium text-background">
        <Plus className="h-3.5 w-3.5" /> {primary}
      </button>
      <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-surface-2"><MoreHorizontal className="h-4 w-4" /></button>
    </div>
  );
}

function daysTo(d: string) {
  const diff = Math.ceil((+new Date(d) - Date.now()) / 86400000);
  return Math.max(0, diff);
}
