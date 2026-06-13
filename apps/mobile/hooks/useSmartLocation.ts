import { useCallback, useEffect, useState } from 'react';
import {
  venuesForCountry,
  venueToPlaceResult,
  type CuratedVenue,
  type DetectedRegion,
} from '@/lib/location-venues';
import {
  detectCurrentRegion,
  searchPlaces,
  type PlaceResult,
} from '@/services/location.service';

export function useSmartLocation() {
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState<DetectedRegion | null>(null);
  const [curatedVenues, setCuratedVenues] = useState<CuratedVenue[]>([]);
  const [searchResults, setSearchResults] = useState<PlaceResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const detected = await detectCurrentRegion();
      setRegion(detected);
      setCuratedVenues(venuesForCountry(detected.countryCode));
    } catch {
      setError('permission');
      setCuratedVenues(venuesForCountry('SN'));
      setRegion({
        country: 'Sénégal',
        countryCode: 'SN',
        city: 'Dakar',
        region: 'Dakar',
        lat: 14.7167,
        lng: -17.4677,
        address: 'Dakar, Sénégal',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const clearSearch = useCallback(() => setSearchResults([]), []);

  const search = useCallback(
    async (query: string) => {
      if (query.trim().length < 2) {
        setSearchResults([]);
        return;
      }
      setSearching(true);
      try {
        const results = await searchPlaces(query, {
          countryCode: region?.countryCode,
          proximity: region ? { lat: region.lat, lng: region.lng } : undefined,
        });
        setSearchResults(results);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    },
    [region],
  );

  const useGps = useCallback(async (): Promise<DetectedRegion | null> => {
    setGpsBusy(true);
    try {
      const detected = await detectCurrentRegion();
      setRegion(detected);
      setCuratedVenues(venuesForCountry(detected.countryCode));
      setSearchResults([]);
      return detected;
    } catch {
      return null;
    } finally {
      setGpsBusy(false);
    }
  }, []);

  const curatedAsPlaces = curatedVenues.map(venueToPlaceResult);

  return {
    loading,
    region,
    curatedVenues,
    curatedAsPlaces,
    searchResults,
    searching,
    gpsBusy,
    error,
    search,
    clearSearch,
    useGps,
    refresh,
  };
}
