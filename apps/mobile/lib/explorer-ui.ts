/**
 * Helpers UI Explorer — preview policy + libellés (Phase 5 final).
 */

import type { ExplorerAdvancedUiFilters } from '@/lib/explorer-advanced-filters';
import { isAdvancedUiConstrained } from '@/lib/explorer-advanced-filters';
import {
  EXPLORER_PREVIEW_VENUES,
  filterExplorerPreviewVenues,
  isExplorerPreviewVenueId,
} from '@/lib/explorer-preview-venues';
import type { PublishedVenue } from '@/services/venue-discovery.service';

export type ExplorerPreviewGateInput = {
  search: string;
  ui: ExplorerAdvancedUiFilters;
};

export function isExplorerQueryConstrained(input: ExplorerPreviewGateInput): boolean {
  return isAdvancedUiConstrained(input.ui, input.search);
}

/** Plus d'aperçu Unsplash — catalogue vide = vide, y compris en DEV. */
export function isExplorerPreviewEnabled(): boolean {
  return false;
}

export function shouldAllowExplorerPreview(input: ExplorerPreviewGateInput): boolean {
  if (!isExplorerPreviewEnabled()) return false;
  return !isExplorerQueryConstrained(input);
}

export function resolveExplorerDisplayVenues(
  live: PublishedVenue[],
  gate: ExplorerPreviewGateInput,
): { venues: PublishedVenue[]; usingPreview: boolean } {
  if (!shouldAllowExplorerPreview(gate)) {
    return { venues: live, usingPreview: false };
  }
  if (live.length > 0) {
    return { venues: live, usingPreview: false };
  }
  const preview = filterExplorerPreviewVenues({
    search: undefined,
    establishmentType: 'all',
  });
  return {
    venues: preview.length ? preview : EXPLORER_PREVIEW_VENUES,
    usingPreview: preview.length > 0 || EXPLORER_PREVIEW_VENUES.length > 0,
  };
}

export function formatExplorerResultCount(count: number): string {
  if (count <= 0) return 'Aucun établissement';
  if (count === 1) return '1 établissement';
  return `${count} établissements`;
}

export function isRealExplorerVenue(venue: PublishedVenue): boolean {
  return !isExplorerPreviewVenueId(venue.id);
}
