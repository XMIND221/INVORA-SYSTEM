import { createFileRoute } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { mockEvents } from "@/lib/invora-mock";
import { MotherCardPreview } from "@/components/invora/MotherCardPreview";
import { Link } from "@tanstack/react-router";
import { History } from "lucide-react";
import { EmptyState } from "@/components/invora/States";
import { CtaButton } from "@/components/invora/CtaButton";

export const Route = createFileRoute("/wallet/")({
  head: () => ({ meta: [{ title: "Mes accès — INVORA" }] }),
  component: Wallet,
});

function Wallet() {
  const passes = mockEvents.filter((e) => e.status === "published").slice(0, 3);
  return (
    <MobileShell showTabs>
      <header className="flex items-center justify-between px-5 pt-6">
        <h1 className="font-display text-3xl">Mes accès</h1>
        <Link to="/wallet/history" className="press grid h-11 w-11 place-items-center rounded-full bg-[color:var(--surface-2)]">
          <History className="h-5 w-5" />
        </Link>
      </header>
      <div className="space-y-4 px-5 pt-6 stagger">
        {passes.length === 0 ? (
          <EmptyState title="Aucun accès" hint="Vos accès reçus apparaîtront ici." action={<CtaButton to="/public/claim" variant="primary">Réclamer un accès</CtaButton>} />
        ) : passes.map((e) => (
          <Link key={e.id} to={`/wallet/${e.id}` as any} className="press block">
            <MotherCardPreview event={e} size="md" />
          </Link>
        ))}
      </div>
    </MobileShell>
  );
}
