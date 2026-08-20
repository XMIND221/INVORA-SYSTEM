import { StyleSheet, View } from 'react-native';
import { OfficialAccessPass } from '@/components/access-identity/OfficialAccessPass';
import { accessPassTypeFromLabel } from '@/lib/access-identity/from-pass';
import type { AccessPassLiveFields } from '@/lib/access-identity/types';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { SupportDocumentKind } from '@/lib/invora-support-catalog';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import type { ExperienceUniverse } from '@/types/experience-create';

/** Largeur de référence `OfficialAccessPass` size="lg". */
const DESIGN_W = 330;
const ASPECT = 340 / 580;

export type InvoraSupportDocumentProps = {
  documentKind: SupportDocumentKind;
  accessCode: string;
  roleLabel: string;
  guestName: string;
  qrValue: string;
  reference?: string;
  eventTitle: string;
  eventSubtitle?: string;
  dateLabel?: string;
  location?: string;
  coverUri?: string | null;
  categorySlug: CreativeCategorySlug;
  universe: ExperienceUniverse;
  width?: number;
  height?: number;
};

/**
 * Support nominatif — rendu officiel Access Identity Studio.
 * Remplace l'ancienne bibliothèque signature (InvoraSignatureCard).
 */
export function InvoraSupportDocument({
  accessCode,
  roleLabel,
  guestName,
  qrValue,
  reference,
  eventTitle,
  dateLabel,
  location,
  coverUri,
  width = DESIGN_W,
  height,
}: InvoraSupportDocumentProps) {
  const passType = accessPassTypeFromLabel(accessCode || roleLabel);
  const targetW = width;
  const targetH = height ?? Math.round(targetW / ASPECT);
  const scale = targetW / DESIGN_W;
  const designH = Math.round(DESIGN_W / ASPECT);

  const live: AccessPassLiveFields = {
    eventTitle: eventTitle?.trim() || 'Événement',
    accessTypeLabel: roleLabel,
    holderName: guestName?.trim() || 'Titulaire',
    holderRole: roleLabel,
    reference: reference?.trim() || accessCode.toUpperCase(),
    dateLabel: dateLabel?.trim() || '—',
    timeLabel: '',
    location: location?.trim() || '',
    coverUri: resolveEventCoverUri(coverUri),
    qrValue: qrValue?.trim() || undefined,
  };

  return (
    <View style={[styles.shell, { width: targetW, height: targetH }]}>
      <View
        style={{
          width: DESIGN_W,
          height: designH,
          transform: [{ scale }],
          transformOrigin: 'top left' as const,
        }}
      >
        <OfficialAccessPass type={passType} live={live} size="lg" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    overflow: 'hidden',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  },
});
