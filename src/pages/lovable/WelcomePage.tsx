import { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { useAuth } from '@/hooks/useAuth';

/** Phase 12B — plus de choix de rôle ; entrée auth ou dashboard. */
export default function WelcomePage() {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('invora.role');
    }
  }, []);

  if (!isLoading && isAuthenticated) {
    return <Navigate to={LOVABLE_ROUTES.accueil} replace />;
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="absolute inset-0 -z-10 opacity-60 bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,oklch(0.2_0_0),transparent)]" />

      <div className="mx-auto max-w-md min-h-screen px-6 pt-14 pb-10 flex flex-col">
        <div className="flex items-center justify-between">
          <span className="font-serif italic text-2xl tracking-tight">Invora</span>
          <span className="eyebrow">Expériences</span>
        </div>

        <div className="mt-16">
          <div className="eyebrow mb-4">Système d’expériences</div>
          <h1 className="text-[40px] leading-[1.02] font-light tracking-tight">
            Un compte.
            <br />
            <span className="font-serif italic">Plusieurs contextes.</span>
          </h1>
          <p className="mt-4 text-sm text-muted-foreground max-w-xs">
            Organisez, invitez, vendez, diffusez et scannez — sans choisir qui vous êtes.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          <Link
            to={LOVABLE_ROUTES.auth}
            className="group w-full p-4 bg-primary text-primary-foreground rounded-2xl flex items-center justify-between"
          >
            <span className="text-base font-medium">Connexion / inscription</span>
            <ArrowUpRight className="size-4" />
          </Link>
          <Link
            to={LOVABLE_ROUTES.decouvrir}
            className="group w-full p-4 bg-surface/70 border border-border rounded-2xl flex items-center justify-between text-left hover:border-border-strong transition"
          >
            <span className="text-sm text-muted-foreground">Explorer sans compte</span>
            <ArrowUpRight className="size-4 text-muted-foreground" />
          </Link>
        </div>

        <Link
          to={LOVABLE_ROUTES.professionnel}
          className="mt-8 text-center text-xs text-muted-foreground underline underline-offset-2"
        >
          Vous représentez un musée, un parc ou un site touristique ? Devenir partenaire professionnel
        </Link>

        <p className="mt-auto pt-8 text-center text-[11px] text-muted-foreground">
          Wallet transversal · INVITER · VENDRE · DIFFUSION · SCANNER
        </p>
      </div>
    </main>
  );
}
