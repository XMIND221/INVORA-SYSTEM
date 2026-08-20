import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { findEvent } from "@/lib/invora-mock";
import { useState } from "react";
import { CtaButton } from "@/components/invora/CtaButton";

export const Route = createFileRoute("/evenements/$id/billets/create")({
  component: BilletsCreate,
});

function BilletsCreate() {
  const { id } = useParams({ from: "/evenements/$id/billets/create" });
  const event = findEvent(id);
  const navigate = useNavigate();
  const [name, setName] = useState("Pass Soirée");
  const [price, setPrice] = useState(20000);
  const [stock, setStock] = useState(100);
  const [desc, setDesc] = useState("Accès complet à la soirée");
  return (
    <MobileShell bg="vendre" header={<ScreenHeader back={`/evenements/${event.id}/billets`} title="Nouveau billet" />}>
      <form className="space-y-3 px-5 pt-4" onSubmit={(e) => { e.preventDefault(); navigate({ to: "/evenements/$id/billets" as any, params: { id } as any }); }}>
        <Field label="Nom"><input value={name} onChange={(e)=>setName(e.target.value)} className={cls}/></Field>
        <Field label="Prix (FCFA)"><input type="number" value={price} onChange={(e)=>setPrice(+e.target.value)} className={cls}/></Field>
        <Field label="Stock"><input type="number" value={stock} onChange={(e)=>setStock(+e.target.value)} className={cls}/></Field>
        <Field label="Description"><textarea value={desc} onChange={(e)=>setDesc(e.target.value)} rows={3} className={cls + " py-2"}/></Field>
        <div className="pt-4"><CtaButton type="submit" variant="vendre" size="lg" block>Créer le billet</CtaButton></div>
      </form>
    </MobileShell>
  );
}
const cls = "h-12 w-full rounded-xl border border-[color:var(--border-strong)] bg-[color:var(--card)] px-3 text-[14px] outline-none focus:border-[color:var(--accent-vendre)]";
function Field({label,children}:{label:string;children:React.ReactNode}){return(<label className="block"><span className="mb-1.5 block text-[11px] uppercase tracking-[0.18em] text-[color:var(--muted-foreground)]">{label}</span>{children}</label>);}
