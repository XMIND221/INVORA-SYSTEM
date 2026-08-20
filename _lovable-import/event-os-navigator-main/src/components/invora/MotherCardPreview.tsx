import { cn } from "@/lib/utils";
import type { MockEvent } from "@/lib/invora-mock";
import { Sparkles } from "lucide-react";

export function MotherCardPreview({
  event, size = "md", className,
}: { event: MockEvent; size?: "sm" | "md" | "lg" | "hero"; className?: string }) {
  const heights = { sm: 180, md: 260, lg: 360, hero: 440 } as const;
  const h = heights[size];
  const glow = event.universe === "inviter" ? "glow-gold" : "glow-blue";
  return (
    <div
      className={cn("relative overflow-hidden rounded-[24px] border border-[color:var(--border-strong)]", glow, className)}
      style={{ height: h, background: "var(--gradient-hero)" }}
    >
      <img
        src={event.coverUrl}
        alt={event.title}
        className="absolute inset-0 h-full w-full object-cover opacity-60"
        loading="lazy"
      />
      <div className="absolute inset-0" style={{
        background: event.universe === "inviter"
          ? "linear-gradient(180deg, rgba(26,16,40,0.2) 0%, rgba(12,10,9,0.85) 100%)"
          : "linear-gradient(180deg, rgba(15,23,42,0.2) 0%, rgba(8,8,8,0.85) 100%)",
      }} />
      <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 backdrop-blur">
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ background: event.universe === "inviter" ? "var(--accent-inviter)" : "var(--accent-vendre-soft)" }}
        />
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/85">
          {event.universe === "inviter" ? "Inviter" : "Vendre"}
        </span>
      </div>
      {event.countdown && (
        <div className="absolute right-4 top-4 rounded-full bg-black/40 px-2.5 py-1 text-[10px] font-medium tracking-wider text-white/90 backdrop-blur">
          {event.countdown}
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 p-5">
        <div className="text-[10px] uppercase tracking-[0.25em] text-white/60">{event.category}</div>
        <h2 className="mt-1 font-display text-[clamp(22px,6vw,30px)] leading-tight text-white text-balance">{event.title}</h2>
        <div className="mt-2 flex items-center justify-between text-[12px] text-white/80">
          <span>{event.dateLabel}</span>
          <span className="truncate pl-3">{event.location}</span>
        </div>
        {size === "hero" && (
          <div className="mt-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-white/50">
            <Sparkles className="h-3 w-3" />
            <span>Mother Card officielle · INVORA</span>
          </div>
        )}
      </div>
    </div>
  );
}
