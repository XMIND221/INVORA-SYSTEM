import type { MockEvent } from "@/lib/invora-mock";
import { MotherCardPreview } from "./MotherCardPreview";
import { CtaButton } from "./CtaButton";
import { GlassPanel, IconWell, StatBadge } from "./Primitives";
import { Send, Megaphone, Sparkles, ChevronRight, Radio, ScanLine, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function CinematicEventHero({ event }: { event: MockEvent }) {
  return (
    <div className="px-5 pt-2">
      <MotherCardPreview event={event} size="md" />
    </div>
  );
}

export function SmartHubPanel({ event }: { event: MockEvent }) {
  const isInviter = event.universe === "inviter";
  const value = isInviter ? (event.claimed ?? 0) : (event.ticketsSold ?? 0);
  const max = isInviter ? (event.totalAccess ?? 1) : 200;
  const pct = Math.min(100, Math.round((value / max) * 100));
  const mission = isInviter
    ? "Distribuez vos accès à vos invités"
    : "Ouvrez votre billetterie au public";
  const cta = isInviter ? "Distribuer mes accès" : "Gérer mes billets";
  const ctaTo = isInviter
    ? `/evenements/${event.id}/mes-acces/distribute`
    : `/evenements/${event.id}/billets`;
  return (
    <div className="px-5 pt-4">
      <GlassPanel>
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
          <Sparkles className="h-3 w-3" /> Prochaine action
        </div>
        <div className="mt-2 font-display text-[20px] leading-snug text-balance">{mission}</div>
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] text-white/70">
            <span>{isInviter ? "Accès réclamés" : "Billets vendus"}</span>
            <span>{value} / {max}</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full"
              style={{
                width: `${pct}%`,
                background: isInviter ? "var(--gradient-gold)" : "var(--gradient-blue)",
              }}
            />
          </div>
        </div>
        <div className="mt-4">
          <CtaButton to={ctaTo as any} variant={isInviter ? "inviter" : "vendre"} size="md" block>
            {cta}
          </CtaButton>
        </div>
      </GlassPanel>
    </div>
  );
}

export function HubThreeDoors({ event }: { event: MockEvent }) {
  const isInviter = event.universe === "inviter";
  const doors = [
    {
      title: "Préparer",
      subtitle: isInviter ? "Accès, invités, équipe" : "Billets, équipe, supports",
      stat: isInviter ? `${event.totalAccess ?? 0}` : `${event.ticketTypes ?? 0}`,
      statLabel: isInviter ? "accès" : "types billets",
      Icon: Send,
      to: `/evenements/${event.id}/preparer`,
    },
    {
      title: "Communiquer",
      subtitle: "Studio, supports, distribution",
      stat: `${event.sent ?? event.ticketsSold ?? 0}`,
      statLabel: isInviter ? "invitations" : "ventes",
      Icon: Megaphone,
      to: `/evenements/${event.id}/studio`,
    },
    {
      title: "Jour J",
      subtitle: "Scanner, stats, activité",
      stat: `${event.scansToday ?? 0}`,
      statLabel: "scans aujourd'hui",
      Icon: Radio,
      to: `/evenements/${event.id}/jour-j`,
    },
  ];
  return (
    <div className="pt-5">
      <div className="flex items-baseline justify-between px-5">
        <h3 className="font-display text-lg">Les 3 portes</h3>
        <span className="text-[11px] text-[color:var(--muted-foreground)]">Glissez ←</span>
      </div>
      <div className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2 scrollbar-none">
        {doors.map((d) => (
          <Link
            key={d.title}
            to={d.to as any}
            className="press relative w-[78%] shrink-0 snap-start overflow-hidden rounded-[22px] border border-[color:var(--border)] bg-[color:var(--card)] p-5"
            style={{
              background:
                isInviter
                  ? "linear-gradient(165deg, rgba(212,175,55,0.10) 0%, var(--card) 60%)"
                  : "linear-gradient(165deg, rgba(59,130,246,0.10) 0%, var(--card) 60%)",
            }}
          >
            <IconWell Icon={d.Icon} universe={event.universe} />
            <div className="mt-4 font-display text-xl">{d.title}</div>
            <div className="mt-1 text-[12px] text-[color:var(--muted-foreground)]">{d.subtitle}</div>
            <div className="mt-5 flex items-end justify-between">
              <StatBadge value={d.stat} label={d.statLabel} accent={event.universe} />
              <ArrowUpRight className="h-5 w-5 text-[color:var(--muted-foreground)]" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function TrustActivityStrip({ event }: { event: MockEvent }) {
  if (event.phase !== "jour-j") return null;
  return (
    <div className="px-5 pt-4">
      <Link
        to={`/evenements/${event.id}/activite` as any}
        className="press flex items-center gap-3 rounded-2xl border border-[color:var(--accent-vendre)]/30 bg-[color:var(--surface-2)]/60 px-4 py-3"
      >
        <span className="relative grid h-9 w-9 place-items-center rounded-full bg-[color:var(--success)]/20">
          <span className="absolute inset-0 animate-ping rounded-full bg-[color:var(--success)]/30" />
          <ScanLine className="h-4 w-4 text-[color:var(--success)]" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-semibold">En direct · {event.scansToday} scans aujourd'hui</div>
          <div className="truncate text-[11px] text-[color:var(--muted-foreground)]">Dernier scan il y a 2 min</div>
        </div>
        <ChevronRight className="h-4 w-4 text-[color:var(--muted-foreground)]" />
      </Link>
    </div>
  );
}
