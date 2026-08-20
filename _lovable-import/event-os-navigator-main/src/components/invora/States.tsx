import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Inbox, WifiOff, AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";
import { CtaButton } from "./CtaButton";
import { IconWell } from "./Primitives";
import type { Universe } from "@/lib/invora-mock";

export function EventOsMenuRow({
  Icon, title, subtitle, to, universe, badge,
}: { Icon: any; title: string; subtitle?: string; to: string; universe?: Universe; badge?: ReactNode }) {
  return (
    <Link
      to={to}
      className="press flex items-center gap-3 rounded-2xl border border-[color:var(--border)] bg-[color:var(--card)] px-4 py-3.5"
    >
      <IconWell Icon={Icon} universe={universe} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14px] font-semibold">{title}</div>
        {subtitle && <div className="truncate text-[12px] text-[color:var(--muted-foreground)]">{subtitle}</div>}
      </div>
      {badge}
      <ChevronRight className="h-4 w-4 shrink-0 text-[color:var(--muted-foreground)]" />
    </Link>
  );
}

export function EmptyState({
  Icon = Inbox, title, hint, action,
}: { Icon?: any; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[color:var(--surface-2)]">
        <Icon className="h-6 w-6 text-[color:var(--muted-foreground)]" />
      </div>
      <div className="font-display text-xl">{title}</div>
      {hint && <p className="max-w-xs text-sm text-[color:var(--muted-foreground)]">{hint}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message = "Une erreur est survenue", onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[color:var(--destructive)]/15 text-[color:var(--destructive)]">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <div className="font-display text-xl">Oups</div>
      <p className="max-w-xs text-sm text-[color:var(--muted-foreground)]">{message}</p>
      {onRetry && <CtaButton onClick={onRetry} variant="secondary" size="sm">Réessayer</CtaButton>}
    </div>
  );
}

export function OfflineState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[color:var(--surface-2)] text-[color:var(--warning)]">
        <WifiOff className="h-6 w-6" />
      </div>
      <div className="font-display text-xl">Hors ligne</div>
      <p className="max-w-xs text-sm text-[color:var(--muted-foreground)]">Vérifiez votre connexion pour continuer.</p>
      {onRetry && <CtaButton onClick={onRetry} variant="secondary" size="sm">Réessayer</CtaButton>}
    </div>
  );
}

export function SkeletonCard({ h = 96, className }: { h?: number; className?: string }) {
  return <div className={cn("skeleton w-full", className)} style={{ height: h }} />;
}

export function LoadingState({ variant = "list" }: { variant?: "list" | "hub" | "wallet" }) {
  if (variant === "hub") {
    return (
      <div className="space-y-4 px-5 stagger">
        <SkeletonCard h={260} />
        <SkeletonCard h={120} />
        <div className="flex gap-3 overflow-hidden">
          <SkeletonCard h={180} className="!w-[78%] shrink-0" />
          <SkeletonCard h={180} className="!w-[78%] shrink-0" />
        </div>
        <SkeletonCard h={80} />
      </div>
    );
  }
  if (variant === "wallet") {
    return (
      <div className="space-y-4 px-5 stagger">
        <SkeletonCard h={140} />
        <SkeletonCard h={140} />
        <SkeletonCard h={140} />
      </div>
    );
  }
  return (
    <div className="space-y-3 px-5 stagger">
      <SkeletonCard h={48} />
      <SkeletonCard h={100} />
      <SkeletonCard h={100} />
      <SkeletonCard h={100} />
      <SkeletonCard h={100} />
    </div>
  );
}
