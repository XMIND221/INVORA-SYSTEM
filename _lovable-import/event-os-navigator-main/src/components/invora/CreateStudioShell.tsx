import { Link } from "@tanstack/react-router";
import { ArrowLeft, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const STEPS = ["Univers", "Gestion", "Événement", "Accès", "Mother Card"] as const;

export function CreateStudioShell({
  step, back, close = "/evenements", children, footer,
}: { step: 1 | 2 | 3 | 4 | 5; back?: string; close?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mobile-shell" style={{ background: "var(--gradient-hero)" }}>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 bg-[color:var(--background)]/70 px-4 backdrop-blur-xl border-b border-[color:var(--border)]">
        {back ? (
          <Link to={back} className="press grid h-10 w-10 place-items-center rounded-full bg-[color:var(--surface-2)]/80">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        ) : <span className="w-10" />}
        <div className="flex flex-1 items-center justify-center gap-2">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i + 1 === step ? "w-6 bg-[color:var(--foreground)]" :
                i + 1 < step ? "w-1.5 bg-[color:var(--foreground)]/80" :
                "w-1.5 bg-white/20"
              )}
            />
          ))}
        </div>
        <Link to={close} className="press grid h-10 w-10 place-items-center rounded-full bg-[color:var(--surface-2)]/80">
          <X className="h-5 w-5" />
        </Link>
      </header>
      <div className="px-5 pb-40 pt-3 animate-enter">
        <div className="text-[11px] uppercase tracking-[0.25em] text-[color:var(--muted-foreground)]">
          Étape {step} / 5 · {STEPS[step - 1]}
        </div>
        <div className="mt-4">{children}</div>
      </div>
      {footer && (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[430px] bg-gradient-to-t from-[color:var(--background)] via-[color:var(--background)]/95 to-transparent px-5 pb-[max(env(safe-area-inset-bottom),20px)] pt-6">
          {footer}
        </div>
      )}
    </div>
  );
}
