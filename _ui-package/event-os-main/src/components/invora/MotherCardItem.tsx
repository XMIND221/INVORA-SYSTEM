import { Link } from "@tanstack/react-router";
import type { MotherCard } from "@/lib/mock/invora";
import { Calendar, MapPin } from "lucide-react";

const statusLabel: Record<MotherCard["status"], string> = {
  draft: "Brouillon", active: "En cours", live: "Live", ended: "Terminé",
};
const statusDot: Record<MotherCard["status"], string> = {
  draft: "bg-muted-foreground", active: "bg-accent", live: "bg-success animate-pulse", ended: "bg-muted-foreground/60",
};

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

export function MotherCardItem({ card }: { card: MotherCard }) {
  return (
    <Link
      to="/mother-cards/$id"
      params={{ id: card.id }}
      className="group block overflow-hidden rounded-3xl border border-border bg-surface-2 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.6)] transition-transform active:scale-[0.99]"
    >
      <div
        className="relative h-36 w-full"
        style={{ background: card.cover }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
        <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white/90 backdrop-blur">
          <span className={`h-1.5 w-1.5 rounded-full ${statusDot[card.status]}`} />
          {statusLabel[card.status]}
        </div>
        <div className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/30 px-2.5 py-1 text-[10px] font-medium text-white/90 backdrop-blur">
          {card.category}
        </div>
        <div className="absolute bottom-3 left-4 right-4">
          <h3 className="truncate text-[17px] font-semibold text-white">{card.title}</h3>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-center gap-4 text-[12px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{fmtDate(card.date)}</span>
          <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{card.city}</span>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground">Progression</span>
            <span className="font-medium tabular-nums">{card.progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
            <div
              className="h-full rounded-full"
              style={{ width: `${card.progress}%`, background: card.accent }}
            />
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 pt-1 text-center">
          <Stat label="Invités" value={card.guests.invited || card.tickets.capacity} />
          <Stat label="Billets" value={card.tickets.sold} />
          <Stat label="Scans" value={card.scans.done} />
          <Stat label="Revenus" value={card.tickets.revenue ? `${Math.round(card.tickets.revenue / 1000)}k€` : "—"} />
        </div>
      </div>
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-surface-3/60 py-2">
      <div className="text-[13px] font-semibold tabular-nums">{value}</div>
      <div className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
