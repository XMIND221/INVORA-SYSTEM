import { createFileRoute } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { SurfaceCard } from "@/components/invora/Primitives";

export const Route = createFileRoute("/wallet/history")({
  component: WalletHistory,
});

function WalletHistory() {
  return (
    <MobileShell header={<ScreenHeader back="/wallet" title="Historique" />}>
      <div className="space-y-2 px-5 pt-4 stagger">
        {[
          ["Soirée Saint-Louis", "Sam 1 nov 2025", "Scanné"],
          ["Festival Yelen", "Ven 8 août 2025", "Scanné"],
          ["Conf Tech Africa", "Sam 14 juin 2025", "Scanné"],
        ].map(([t, d, s], i) => (
          <SurfaceCard key={i}>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{t}</div>
                <div className="text-[12px] text-[color:var(--muted-foreground)]">{d}</div>
              </div>
              <span className="rounded-full bg-[color:var(--success)]/15 px-2.5 py-1 text-[10px] text-[color:var(--success)]">{s}</span>
            </div>
          </SurfaceCard>
        ))}
      </div>
    </MobileShell>
  );
}
