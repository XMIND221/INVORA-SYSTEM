import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { CtaButton } from "@/components/invora/CtaButton";

export const Route = createFileRoute("/auth/password")({
  head: () => ({ meta: [{ title: "Mot de passe — INVORA" }] }),
  component: AuthPassword,
});

function AuthPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("amadou@example.com");
  const [pwd, setPwd] = useState("");
  return (
    <MobileShell bg="hero" header={<ScreenHeader back="/auth/enter" />}>
      <form
        onSubmit={(e) => { e.preventDefault(); navigate({ to: "/accueil" }); }}
        className="px-6 pt-6 space-y-4"
      >
        <h1 className="font-display text-3xl">Se connecter</h1>
        <p className="text-sm text-[color:var(--muted-foreground)]">Avec votre email et mot de passe.</p>
        <input
          type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email"
          className="h-14 w-full rounded-2xl border border-[color:var(--border-strong)] bg-[color:var(--card)] px-4 text-[15px] outline-none focus:border-[color:var(--accent-vendre)]"
        />
        <input
          type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} placeholder="Mot de passe"
          className="h-14 w-full rounded-2xl border border-[color:var(--border-strong)] bg-[color:var(--card)] px-4 text-[15px] outline-none focus:border-[color:var(--accent-vendre)]"
        />
        <CtaButton type="submit" variant="primary" size="lg" block>Se connecter</CtaButton>
      </form>
    </MobileShell>
  );
}
