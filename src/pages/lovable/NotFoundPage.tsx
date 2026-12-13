import { useRouteError, isRouteErrorResponse } from 'react-router-dom';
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
            : 'Cette adresse n’existe pas. Retournez à l’accueil.'
        }
        backTo="/"
        backLabel="Accueil"
      />
    </div>
  );
}
