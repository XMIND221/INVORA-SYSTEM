import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { MobileShell } from "@/components/invora/MobileShell";
import { CtaButton } from "@/components/invora/CtaButton";
import { NavLink } from "@/components/invora/NavLink";

export const Route = createFileRoute("/auth/enter")({
  head: () => ({ meta: [{ title: "Connexion — INVORA" }] }),
  component: AuthEnter,
});

function AuthEnter() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("amadou@example.com");
  return (
    <MobileShell bg="hero">
      <div className="flex min-h-dvh flex-col px-6 pt-20">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-[color:var(--muted-foreground)]">
          <Sparkles className="h-3 w-3" /> INVORA
        </div>
        <h1 className="mt-3 font-display text-4xl leading-tight text-balance">
          Vos événements, en majesté.
        </h1>
        <p className="mt-3 text-sm text-[color:var(--muted-foreground)]">
          Entrez votre email pour recevoir un code de connexion.
        </p>
        <form
          onSubmit={(e) => { e.preventDefault(); navigate({ to: "/auth/verify" }); }}
          className="mt-8 space-y-3"
        >
          <label className="block text-[11px] uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">Email</label>
          <input
            type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="h-14 w-full rounded-2xl border border-[color:var(--border-strong)] bg-[color:var(--card)] px-4 text-[15px] outline-none focus:border-[color:var(--accent-vendre)]"
            placeholder="vous@exemple.com"
          />
          <CtaButton type="submit" variant="primary" size="lg" block>Continuer</CtaButton>
        </form>
        <NavLink to="/auth/password" className="mt-6 text-center text-[13px] text-[color:var(--muted-foreground)] underline-offset-4 hover:underline">
          J'ai déjà un mot de passe
        </NavLink>
      </div>
    </MobileShell>
  );
}
