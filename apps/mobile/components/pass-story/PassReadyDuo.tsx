import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import ViewShot, { captureRef } from 'react-native-view-shot';
import { GuestOfficialPass } from '@/components/access-catalog/GuestOfficialPass';
import { OfficialAccessPass } from '@/components/access-identity/OfficialAccessPass';
import { officialAccessFromLabel } from '@/lib/access-catalog/accessTheme';
import { catalogPassFieldsFromDigitalPass } from '@/lib/access-catalog/from-live';
import { PackMotherCard } from '@/components/mother-cards/PackMotherCard';
import {
  accessPassLiveFromDigitalPass,
  accessPassTypeFromLabel,
} from '@/lib/access-identity/from-pass';
import { officialMotherCardByLabel } from '@/lib/mother-cards';
import type { OfficialPackLiveFields } from '@/components/mother-cards/OfficialPackMotherCard';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { normalizeShareableFileUri } from '@/lib/share-file-uri';
import { useCoverDisplayUri } from '@/services/cover-upload.service';
import type { DigitalPass } from '@/types/digital-pass';
import { fonts, spacing } from '@/constants/theme';

export type PassReadyDuoHandle = {
  captureBoth: () => Promise<{ motherUri: string | null; accessUri: string }>;
};

type Props = {
  pass: DigitalPass;
};

function formatDateLabel(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatTimeLabel(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Première page du pass : Mother Card à gauche, Accès à droite.
 * Capturable pour enregistrer les deux images.
 */
export const PassReadyDuo = forwardRef<PassReadyDuoHandle, Props>(function PassReadyDuo(
  { pass },
  ref,
) {
  const { width: winW } = useWindowDimensions();
  const motherShotRef = useRef<React.ComponentRef<typeof ViewShot>>(null);
  const accessShotRef = useRef<React.ComponentRef<typeof ViewShot>>(null);

  const coverRaw =
    resolveEventCoverUri(pass.event.coverUrl) ||
    '';
  const coverUri = useCoverDisplayUri(coverRaw) || coverRaw;
  const packMeta = useMemo(() => {
    const label = pass.event.categoryLabel?.trim();
    if (label) {
      const byLabel = officialMotherCardByLabel(label);
      if (byLabel) return byLabel;
    }
    const slug = (pass.event.categorySlug ?? '').trim().toLowerCase();
    if (slug.includes('mariage') || /mariage/i.test(pass.event.title)) {
      return officialMotherCardByLabel('Mariage');
    }
    if (slug.includes('bapteme') || slug.includes('baptême')) {
      return officialMotherCardByLabel('Baptême');
    }
    if (slug.includes('anniv')) {
      return officialMotherCardByLabel('Anniversaire');
    }
    // Dernier recours : Mother Card générique dès qu'il y a une cover
    return coverUri ? officialMotherCardByLabel('Mariage') : undefined;
  }, [pass.event.categoryLabel, pass.event.categorySlug, pass.event.title, coverUri]);

  const motherLive = useMemo((): OfficialPackLiveFields => {
    return {
      title: pass.event.title,
      subtitle: pass.event.subtitle,
      categorySlug: pass.event.categorySlug,
      celebrantName1: pass.event.celebrantName1,
      celebrantName2: pass.event.celebrantName2,
      dateLabel: formatDateLabel(pass.event.startsAt),
      timeLabel: formatTimeLabel(pass.event.startsAt),
      location: pass.event.location,
      organizer: pass.event.organizerName,
    };
  }, [pass]);

  const labelOrCode = pass.accessTypeLabel || pass.passType;
  const official = useMemo(() => officialAccessFromLabel(labelOrCode), [labelOrCode]);
  const catalogFields = useMemo(() => catalogPassFieldsFromDigitalPass(pass), [pass]);
  const passType = useMemo(
    () => accessPassTypeFromLabel(labelOrCode),
    [labelOrCode],
  );
  const accessLive = useMemo(() => accessPassLiveFromDigitalPass(pass), [pass]);

  const cardMaxH = Math.min(340, Math.round(winW * 0.72));
  const narrow = winW < 380;

  useImperativeHandle(ref, () => ({
    captureBoth: async () => {
      await new Promise((r) => setTimeout(r, 280));
      let motherUri: string | null = null;
      if (motherShotRef.current && packMeta && coverUri) {
        try {
          const capture = motherShotRef.current.capture;
          const raw =
            typeof capture === 'function'
              ? await capture.call(motherShotRef.current)
              : await captureRef(motherShotRef, { format: 'png', quality: 1, result: 'tmpfile' });
          motherUri = normalizeShareableFileUri(String(raw));
        } catch {
          motherUri = null;
        }
      }

      if (!accessShotRef.current) throw new Error('Capture Accès indisponible.');
      const accessCapture = accessShotRef.current.capture;
      const accessRaw =
        typeof accessCapture === 'function'
          ? await accessCapture.call(accessShotRef.current)
          : await captureRef(accessShotRef, { format: 'png', quality: 1, result: 'tmpfile' });
      const accessUri = normalizeShareableFileUri(String(accessRaw));
      if (!accessUri.startsWith('file://') && !accessUri.startsWith('content://')) {
        throw new Error('Capture Accès échouée.');
      }
      return { motherUri, accessUri };
    },
  }));

  return (
    <View style={[styles.wrap, narrow && styles.wrapStack]}>
      {packMeta && coverUri ? (
        <View style={styles.col}>
          <Text style={styles.colLabel}>Mother Card</Text>
          <ViewShot
            ref={motherShotRef}
            style={styles.shot}
            options={{ format: 'png', quality: 1, result: 'tmpfile' }}
            collapsable={false}
          >
            <PackMotherCard
              card={packMeta}
              imageUri={coverUri}
              size="sm"
              maxHeight={cardMaxH}
              createUnifiedDesign
              live={motherLive}
            />
          </ViewShot>
        </View>
      ) : null}

      <View style={styles.col}>
        <Text style={styles.colLabel}>Accès</Text>
        <ViewShot
          ref={accessShotRef}
          style={styles.shot}
          options={{ format: 'png', quality: 1, result: 'tmpfile' }}
          collapsable={false}
        >
          {official ? (
            <GuestOfficialPass labelOrCode={labelOrCode} fields={catalogFields} width={narrow ? 280 : 168} />
          ) : (
            <OfficialAccessPass type={passType} live={accessLive} size="sm" />
          )}
        </ViewShot>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: spacing.sm,
    width: '100%',
  },
  wrapStack: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  col: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    minWidth: 140,
    maxWidth: 200,
  },
  colLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: 'rgba(245,236,216,0.55)',
  },
  shot: {
    alignItems: 'center',
  },
});
