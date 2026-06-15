import { Link } from 'react-router-dom';
import { LOVABLE_ROUTES, ROUTES } from '@/lib/constants';

export function PermissionDeniedState({
  description = 'Connectez-vous avec un compte organisateur pour continuer.',
  actionLabel = 'Se connecter',
  actionTo,
}: {
  description?: string;
  actionLabel?: string;
  actionTo?: string;
}) {
  const loginTo = actionTo ?? LOVABLE_ROUTES.auth ?? ROUTES.auth;
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow mb-2">Accès refusé</p>
      <h2 className="font-serif italic text-2xl">Connexion requise</h2>
      <p className="text-sm text-muted-foreground mt-2 max-w-xs">{description}</p>
      <Link
        to={loginTo}
        className="mt-6 inline-flex px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm"
      >
        {actionLabel}
      </Link>
    </div>
  );
}
