import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CreateStepHeader } from '@/components/create/CreateStepHeader';
import { LocationPremiumPreview } from '@/components/create/LocationPremiumPreview';
import { VenueSuggestionCard } from '@/components/create/VenueSuggestionCard';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { PressableClean } from '@/components/PressableClean';
import { Screen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { CardSkeleton } from '@/components/states/Skeleton';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { useSmartLocation } from '@/hooks/useSmartLocation';
import { createStepRoute } from '@/lib/create-steps';
import { citiesForCountry, googleMapsUrl, parseGoogleMapsLink } from '@/lib/location-cities';
import { validateLocationStep } from '@/lib/experience-validation';
import type { PlaceResult } from '@/services/location.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export default function CreateLocationScreen() {
  const router = useRouter();
  const { draft, updateDraft } = useExperienceCreate();
  const smart = useSmartLocation();
  const [query, setQuery] = useState('');
  const [pasteValue, setPasteValue] = useState('');
  const errors = validateLocationStep(draft);

  const cities = useMemo(
    () => citiesForCountry(smart.region?.countryCode ?? 'SN'),
    [smart.region?.countryCode],
  );

  const applyPlace = useCallback(
    (p: PlaceResult, cityLabel?: string) => {
      const maps = googleMapsUrl(p.lat, p.lng, p.label);
      updateDraft({
        location: p.label,
        locationAddress: p.address,
        locationLat: p.lat,
        locationLng: p.lng,
        locationPlaceId: p.placeId,
        locationCity: cityLabel ?? smart.region?.city ?? draft.locationCity,
        locationCountry: smart.region?.country ?? draft.locationCountry,
        locationRegion: smart.region?.region ?? draft.locationRegion,
        locationMapsUrl: maps,
      });
      setQuery(p.label);
      smart.clearSearch();
    },
    [draft.locationCity, draft.locationCountry, draft.locationRegion, smart, updateDraft],
  );

  async function onUseGps() {
    const detected = await smart.useGps();
    if (!detected) return;
    const maps = googleMapsUrl(detected.lat, detected.lng, detected.city);
    updateDraft({
      location: detected.city,
      locationAddress: detected.address,
      locationLat: detected.lat,
      locationLng: detected.lng,
      locationPlaceId: 'gps-current',
      locationCountry: detected.country,
      locationCity: detected.city,
      locationRegion: detected.region,
      locationMapsUrl: maps,
    });
    setQuery(detected.city);
  }

  function onPasteConfirm() {
    const raw = pasteValue.trim();
    if (!raw) return;

    const parsed = parseGoogleMapsLink(raw);
    if (parsed) {
      applyPlace({
        placeId: 'paste-maps',
        label: parsed.label,
        address: raw,
        lat: parsed.lat,
        lng: parsed.lng,
      });
      setPasteValue('');
      return;
    }

    updateDraft({
      location: raw.split('\n')[0] ?? raw,
      locationAddress: raw,
      locationPlaceId: 'paste-address',
      locationMapsUrl: '',
    });
    setPasteValue('');
  }

  const displayVenues =
    query.trim().length >= 2 && smart.searchResults.length > 0
      ? smart.searchResults
      : smart.curatedAsPlaces;

  const sectionTitle =
    query.trim().length >= 2 && smart.searchResults.length > 0
      ? 'Résultats'
      : smart.region
        ? `Lieux populaires · ${smart.region.country}`
        : 'Lieux recommandés';

  return (
    <Screen scroll keyboard>
      <CreateStepHeader
        stepKey="location"
        title="Où se déroule l'expérience ?"
        subtitle="Villes, lieux emblématiques, carte interactive — tout est anticipé."
      />

      {smart.loading ? (
        <View style={styles.skeletonWrap}>
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : (
        <>
          {smart.region ? (
            <FadeInView>
              <View style={styles.positionCard}>
                <Text style={styles.pin}>📍</Text>
                <View style={styles.positionBody}>
                  <Text style={styles.positionLabel}>Position actuelle</Text>
                  <Text style={styles.positionCity}>
                    {smart.region.city}
                    {smart.region.region ? ` · ${smart.region.region}` : ''}
                  </Text>
                  <Text style={styles.positionCountry}>{smart.region.country}</Text>
                </View>
              </View>
            </FadeInView>
          ) : null}

          <FadeInView delay={40}>
            <Text style={styles.sectionTitle}>Villes suggérées</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cityScroll}>
              {cities.map((city) => (
                <PressableClean
                  key={city.id}
                  style={[styles.cityChip, draft.locationCity === city.label && styles.cityChipActive]}
                  onPress={() =>
                    applyPlace(
                      {
                        placeId: city.id,
                        label: city.label,
                        address: `${city.label}, ${smart.region?.country ?? ''}`,
                        lat: city.lat,
                        lng: city.lng,
                      },
                      city.label,
                    )
                  }
                >
                  <Text style={styles.cityTxt}>{city.label}</Text>
                </PressableClean>
              ))}
            </ScrollView>
          </FadeInView>

          <FadeInView delay={60}>
            <CtaButton
              label={smart.gpsBusy ? 'Localisation…' : 'Utiliser ma position actuelle'}
              variant="secondary"
              onPress={() => void onUseGps()}
              loading={smart.gpsBusy}
              style={{ marginBottom: spacing.md }}
            />
          </FadeInView>

          <FadeInView delay={80}>
            <Text style={styles.searchLabel}>Recherche mondiale</Text>
            <View style={styles.searchRow}>
              <Ionicons name="search-outline" size={18} color={colors.mutedForeground} />
              <TextInput
                style={styles.searchInput}
                value={query}
                onChangeText={(t) => {
                  setQuery(t);
                  void smart.search(t);
                }}
              />
              {smart.searching ? <ActivityIndicator size="small" color={colors.foreground} /> : null}
            </View>
          </FadeInView>

          <FadeInView delay={100}>
            <Text style={styles.searchLabel}>Coller adresse ou lien Google Maps</Text>
            <TextInput
              style={styles.pasteInput}
              value={pasteValue}
              onChangeText={setPasteValue}
              multiline
            />
            {pasteValue.trim().length > 0 ? (
              <CtaButton label="Appliquer" variant="secondary" onPress={onPasteConfirm} style={{ marginBottom: spacing.sm }} />
            ) : null}
          </FadeInView>

          <FadeInView delay={120}>
            <Text style={styles.sectionTitle}>{sectionTitle}</Text>
            {displayVenues.map((venue) => (
              <VenueSuggestionCard
                key={venue.placeId}
                venue={venue}
                featured={query.trim().length < 2}
                selected={
                  draft.locationPlaceId === venue.placeId ||
                  (draft.locationLat === venue.lat && draft.locationLng === venue.lng)
                }
                onPress={() => applyPlace(venue)}
              />
            ))}
          </FadeInView>

          {draft.locationLat != null && draft.locationLng != null ? (
            <LocationPremiumPreview
              label={draft.location}
              address={draft.locationAddress}
              lat={draft.locationLat}
              lng={draft.locationLng}
              mapsUrl={draft.locationMapsUrl}
            />
          ) : null}
        </>
      )}

      {errors.length > 0 && !smart.loading ? (
        <Text style={styles.error}>{errors[0]}</Text>
      ) : null}

      <CtaButton
        label="Qui participe ?"
        onPress={() => router.push(createStepRoute('participants'))}
        disabled={errors.length > 0 || smart.loading}
        style={{ marginTop: spacing.md }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  skeletonWrap: { gap: spacing.sm, marginBottom: spacing.md },
  positionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.foreground,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  pin: { fontSize: 28 },
  positionBody: { flex: 1 },
  positionLabel: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  positionCity: { marginTop: 4, fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  positionCountry: { marginTop: 2, fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  cityScroll: { marginBottom: spacing.md },
  cityChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginRight: spacing.xs,
  },
  cityChipActive: { borderColor: colors.foreground },
  cityTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  searchLabel: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.xs,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.foreground,
    paddingVertical: spacing.xs,
  },
  pasteInput: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.foreground,
    fontFamily: fonts.sans,
    minHeight: 64,
    marginBottom: spacing.xs,
    textAlignVertical: 'top',
  },
  sectionTitle: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  map: {
    width: '100%',
    height: 140,
    borderRadius: radius.md,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  confirmed: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  confirmedBody: { flex: 1 },
  confirmedTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.foreground },
  confirmedMeta: { marginTop: 2, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  error: { marginTop: spacing.sm, color: colors.danger, fontFamily: fonts.sans, fontSize: 12 },
});
