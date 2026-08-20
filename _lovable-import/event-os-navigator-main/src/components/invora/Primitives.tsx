import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import type { Universe } from "@/lib/invora-mock";

export function GlassPanel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("glass-panel rounded-[20px] p-5", className)}>{children}</div>;
}

export function SurfaceCard({
  children, className, universe, glow,
}: { children: ReactNode; className?: string; universe?: Universe; glow?: boolean }) {
  const borderColor =
    universe === "inviter" ? "border-[color:var(--accent-inviter)]/40"
    : universe === "vendre" ? "border-[color:var(--accent-vendre)]/40"
    : "border-[color:var(--border)]";
  return (
    <div
      className={cn(
        "surface-card relative p-4 shadow-[0_8px_24px_rgba(0,0,0,0.4)]",
        borderColor,
        glow && universe === "inviter" && "shadow-gold",
        glow && universe === "vendre" && "shadow-blue",
        className
      )}
    >
      {children}
    </div>
  );
}

export function IconWell({
  Icon, universe, size = "md",
}: { Icon: any; universe?: Universe; size?: "sm" | "md" | "lg" }) {
  const dim = size === "sm" ? "h-9 w-9" : size === "lg" ? "h-14 w-14" : "h-11 w-11";
  const icon = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";
  const bg =
    universe === "inviter" ? "var(--gradient-gold)"
    : universe === "vendre" ? "var(--gradient-blue)"
    : "linear-gradient(135deg, #3A3A48, #232329)";
  const color =
    universe === "inviter" ? "#1A1028"
    : universe === "vendre" ? "#FFFFFF"
    : "#FAFAFA";
  return (
    <div className={cn("grid place-items-center rounded-2xl", dim)} style={{ background: bg, color }}>
      <Icon className={icon} />
    </div>
  );
}

export function StatBadge({ value, label, accent }: { value: ReactNode; label: string; accent?: Universe }) {
  const color =
    accent === "inviter" ? "text-[color:var(--accent-inviter)]"
    : accent === "vendre" ? "text-[color:var(--accent-vendre-soft)]"
    : "text-[color:var(--foreground)]";
  return (
    <div className="flex flex-col">
      <span className={cn("text-[26px] font-semibold leading-none tracking-tight font-sans", color)}>{value}</span>
      <span className="mt-1 text-[11px] text-[color:var(--muted-foreground)]">{label}</span>
    </div>
  );
}

export function ProgressRing({
  value, max, size = 120, label, sublabel, universe = "inviter",
}: { value: number; max: number; size?: number; label?: string; sublabel?: string; universe?: Universe }) {
  const pct = Math.min(1, max > 0 ? value / max : 0);
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - pct);
  const ringColor = universe === "inviter" ? "var(--accent-inviter)" : "var(--accent-vendre)";
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg]">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--surface-3)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={ringColor} strokeWidth={stroke} strokeLinecap="round" fill="none"
          strokeDasharray={c} strokeDashoffset={off}
          style={{ transition: "stroke-dashoffset 600ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display text-2xl">{label ?? `${value}/${max}`}</div>
          {sublabel ? <div className="text-[11px] text-[color:var(--muted-foreground)]">{sublabel}</div> : null}
        </div>
      </div>
    </div>
  );
}
