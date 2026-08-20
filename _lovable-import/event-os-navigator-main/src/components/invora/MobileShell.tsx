import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

interface MobileShellProps {
  children: ReactNode;
  showTabs?: boolean;
  header?: ReactNode;
  className?: string;
  bg?: "default" | "inviter" | "vendre" | "hero";
}

export function MobileShell({ children, showTabs, header, className, bg = "default" }: MobileShellProps) {
  const bgStyle =
    bg === "inviter" ? { background: "var(--gradient-inviter)" }
    : bg === "vendre" ? { background: "var(--gradient-vendre)" }
    : bg === "hero" ? { background: "var(--gradient-hero)" }
    : undefined;
  return (
    <div className="mobile-shell" style={bgStyle}>
      {header}
      <main className={cn("animate-enter", className)} style={{ paddingBottom: showTabs ? 112 : 32 }}>
        {children}
      </main>
      {showTabs ? <BottomNav /> : null}
    </div>
  );
}
