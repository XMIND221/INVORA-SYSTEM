import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { useState } from "react";
import { CtaButton } from "@/components/invora/CtaButton";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/public/claim")({
  head: () => ({ meta: [{ title: "Réclamer mon accès — INVORA" }] }),
  component: Claim,
});

function Claim() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("+221 77 ");
  const [step, setStep] = useState<"input" | "confirmed">("input");
  if (step === "confirmed") {
    return (
      <MobileShell bg="inviter" header={<ScreenHeader back="/public/claim" title="Confirmé" />}>
        <div className="flex flex-col items-center px-6 pt-16 text-center">
          <div className="grid h-20 w-20 place-items-center rounded-full glow-gold" style={{ background: "var(--gradient-gold)" }}>
            <Sparkles className="h-8 w-8 text-[#1A1028]" />
          </div>
          <h1 className="mt-6 font-display text-3xl text-balance">Votre accès est confirmé</h1>
          <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">Retrouvez votre pass dans votre wallet.</p>
          <div className="mt-8 w-full">
            <CtaButton to="/wallet" variant="primary" size="lg" block>Ouvrir mon wallet</CtaButton>
          </div>
        </div>
      </MobileShell>
    );
  }
  return (
    <MobileShell bg="inviter" header={<ScreenHeader back="/public" title="Réclamer mon accès" />}>
      <form onSubmit={(e)=>{e.preventDefault(); setStep("confirmed");}} className="px-6 pt-6 space-y-4">
        <h1 className="font-display text-3xl text-balance">Vous avez été invité</h1>
        <p className="text-sm text-[color:var(--muted-foreground)]">Entrez votre téléphone pour récupérer votre accès.</p>
        <input value={phone} onChange={(e)=>setPhone(e.target.value)} type="tel"
          className="h-14 w-full rounded-2xl border border-[color:var(--border-strong)] bg-[color:var(--card)] px-4 text-[15px] outline-none focus:border-[color:var(--accent-inviter)]" />
        <CtaButton type="submit" variant="inviter" size="lg" block>Confirmer</CtaButton>
      </form>
    </MobileShell>
  );
}
