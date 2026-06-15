import type { ReactNode } from "react";
import { TabBar } from "./TabBar";

export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-black">
      <div className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col bg-background">
        <main className="flex-1 pb-32">{children}</main>
        <TabBar />
      </div>
    </div>
  );
}

export function Screen({
  children, className = "",
}: { children: ReactNode; className?: string }) {
  return <div className={`px-5 pt-3 ${className}`}>{children}</div>;
}

export function SectionTitle({
  eyebrow, title, action,
}: { eyebrow?: string; title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-6 flex items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && (
          <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {eyebrow}
          </div>
        )}
        <h2 className="truncate text-[17px] font-semibold tracking-tight">{title}</h2>
      </div>
      {action}
    </div>
  );
}
