import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { CtaButton } from "@/components/invora/CtaButton";

export const Route = createFileRoute("/auth/verify")({
  head: () => ({ meta: [{ title: "Vérification — INVORA" }] }),
  component: AuthVerify,
});

function AuthVerify() {
  const navigate = useNavigate();
  const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
  const [secs, setSecs] = useState(45);
  useEffect(() => {
    if (secs <= 0) return;
    const t = setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secs]);
  const filled = code.join("").length === 6;
  return (
    <MobileShell bg="hero" header={<ScreenHeader back="/auth/enter" />}>
      <div className="px-6 pt-6">
        <h1 className="font-display text-3xl text-balance">Entrez votre code</h1>
        <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">Code à 6 chiffres envoyé à votre email.</p>
        <div className="mt-8 grid grid-cols-6 gap-2">
          {code.map((c, i) => (
            <input
              key={i} inputMode="numeric" maxLength={1} value={c}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "");
                const next = [...code]; next[i] = v; setCode(next);
                if (v && i < 5) (document.getElementById(`otp-${i + 1}`) as HTMLInputElement)?.focus();
              }}
              id={`otp-${i}`}
              className="h-14 w-full rounded-2xl border border-[color:var(--border-strong)] bg-[color:var(--card)] text-center font-display text-2xl outline-none focus:border-[color:var(--accent-vendre)]"
            />
          ))}
        </div>
        <div className="mt-6 text-center text-[13px] text-[color:var(--muted-foreground)]">
          {secs > 0 ? `Renvoyer dans ${secs}s` : <button className="underline">Renvoyer le code</button>}
        </div>
        <div className="mt-8">
          <CtaButton onClick={() => navigate({ to: "/accueil" })} disabled={!filled} variant="primary" size="lg" block>
            Valider
          </CtaButton>
        </div>
      </div>
    </MobileShell>
  );
}
