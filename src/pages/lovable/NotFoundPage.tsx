import { useRouteError, isRouteErrorResponse, Link } from 'react-router-dom';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { NotFoundState } from '@/components/lovable/ui-states/NotFoundState';

export default function NotFoundPage() {
  const error = useRouteError();
  const is404 = isRouteErrorResponse(error) && error.status === 404;
  const message = isRouteErrorResponse(error)
    ? error.statusText || error.data
    : error instanceof Error
      ? error.message
      : null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NotFoundState
        title={is404 ? 'Page introuvable' : 'Erreur de navigation'}
        description={
          message
            ? String(message)
            : 'Cette adresse n’existe pas. Retournez à l’accueil ou ouvrez une expérience depuis la liste.'
        }
        backTo={LOVABLE_ROUTES.accueil}
        backLabel="Accueil"
      />
      <p className="text-center text-xs text-muted-foreground pb-8 px-6">
        <Link to="/u/inviter" className="underline underline-offset-2">
          INVITER
        </Link>
        {' · '}
        <Link to="/u/vendre" className="underline underline-offset-2">
          VENDRE
        </Link>
        {' · '}
        <Link to={LOVABLE_ROUTES.evenements} className="underline underline-offset-2">
          Événements
        </Link>
      </p>
    </div>
  );
}
