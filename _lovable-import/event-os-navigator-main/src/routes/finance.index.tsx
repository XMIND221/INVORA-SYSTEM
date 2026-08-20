import { createFileRoute } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { fcfa, mockTransactions } from "@/lib/invora-mock";
import { GlassPanel, SurfaceCard } from "@/components/invora/Primitives";
import { CtaButton } from "@/components/invora/CtaButton";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/finance/")({
  head: () => ({ meta: [{ title: "Finance — INVORA" }] }),
  component: Finance,
});

function Finance() {
  const balance = 3240500;
  return (
    <MobileShell header={<ScreenHeader back="/compte" title="Finance" />}>
      <div className="px-5 pt-4">
        <GlassPanel>
          <div className="text-[11px] uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">Solde disponible</div>
          <div className="mt-2 font-display text-[40px] leading-none">{fcfa(balance)}</div>
          <div className="mt-2 text-[12px] text-[color:var(--success)]">+220 000 FCFA cette semaine</div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <CtaButton to="/finance/retraits" variant="primary" size="md">Retirer</CtaButton>
            <CtaButton to="/finance/transactions" variant="glass" size="md">Transactions</CtaButton>
          </div>
        </GlassPanel>
      </div>
      <div className="px-5 pt-5">
        <SurfaceCard>
          <div className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--muted-foreground)]">Évolution 7 jours</div>
          <div className="mt-3 flex h-28 items-end gap-1.5">
            {[35,42,28,55,38,62,45].map((v,i)=>(
              <div key={i} className="flex-1 rounded-t-md" style={{height: `${v*1.4}%`, background:"linear-gradient(180deg, var(--accent-vendre) 0%, transparent 100%)"}}/>
            ))}
          </div>
        </SurfaceCard>
      </div>
      <div className="flex items-baseline justify-between px-5 pt-6">
        <div className="font-display text-xl">Dernières transactions</div>
        <Link to="/finance/transactions" className="text-[12px] text-[color:var(--muted-foreground)]">Tout voir</Link>
      </div>
      <div className="px-5 pt-3 space-y-2 stagger">
        {mockTransactions.slice(0,4).map((t) => (
          <SurfaceCard key={t.id} className="!py-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[14px] font-medium">{t.label}</div>
                <div className="text-[11px] text-[color:var(--muted-foreground)]">{t.date}</div>
              </div>
              <div className={`font-semibold ${t.type==='credit'?'text-[color:var(--success)]':'text-[color:var(--destructive)]'}`}>
                {t.amount > 0 ? "+" : ""}{fcfa(t.amount)}
              </div>
            </div>
          </SurfaceCard>
        ))}
      </div>
    </MobileShell>
  );
}
