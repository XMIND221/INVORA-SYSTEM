import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { lovablePublicTicketing } from '@/lib/constants';

/** Ancien lien /explorer/etablissement/:id → billetterie publique du lieu. */
export function ExplorerVenuePublicRedirect() {
  const { eventId } = useParams<{ eventId: string }>();
  const [params] = useSearchParams();
  if (!eventId) return <Navigate to="/" replace />;
  const qs = params.toString();
  return <Navigate to={`${lovablePublicTicketing(eventId)}${qs ? `?${qs}` : ''}`} replace />;
}
