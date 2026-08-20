import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { AccessCode, TicketDocument, TicketMeta, TicketTitle } from '@/components/ux/TicketDocument';
import { ArchCard } from '@/components/ux/ArchCard';
import { Badge } from '@/components/ux/Badge';
import { BraiseText } from '@/components/ux/BraiseText';
import { CtaButton } from '@/components/ux/CtaButton';
import { EmberHairline } from '@/components/ux/EmberHairline';
import { FadingRule } from '@/components/ux/FadingRule';
import { Kpi } from '@/components/ux/Kpi';
import { QRFrame } from '@/components/ux/QRFrame';
import { ScannerVerdict } from '@/components/ux/ScannerVerdict';
import { SearchField } from '@/components/ux/SearchField';
import { SegmentedControl } from '@/components/ux/SegmentedControl';
import { Stepper } from '@/components/ux/Stepper';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { TextField } from '@/components/ux/TextField';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Démo temporaire Phase 2 — hors navigation métier.
 * Route existante `design-system` (modal) — ne pas promouvoir en produit.
 */
export function DesignSystemScreen() {
  useTheme();
  const noop = () => {};
  const [qty, setQty] = useState(1);
  const [segment, setSegment] = useState<'a' | 'b'>('a');
  const [search, setSearch] = useState('');
  const [showVerdict, setShowVerdict] = useState<'valid' | 'denied' | null>(null);

  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/accueil" title="Braise UI" eyebrow="Design system" />}>
      <View style={styles.root}>
        <Section title="Typography">
          <SurfaceCard elevated>
            <BraiseText variant="display">Bricolage Display</BraiseText>
            <BraiseText variant="h2" style={styles.mt}>Manrope H2</BraiseText>
            <BraiseText variant="body" style={styles.mt}>Manrope body — interface</BraiseText>
            <BraiseText variant="overline" style={styles.mt}>Overline mono</BraiseText>
            <BraiseText variant="accessCode" style={styles.mt}>INV-8842-QX</BraiseText>
            <BraiseText variant="kpi" style={styles.mt}>128 400</BraiseText>
          </SurfaceCard>
        </Section>

        <Section title="Palette">
          <View style={styles.paletteGrid}>
            {(
              [
                ['bgBase', colors.bgBase],
                ['surface', colors.surface],
                ['elevated', colors.surfaceElevated],
                ['braise', colors.accent],
                ['lagune', colors.accentSecondary],
                ['text', colors.textPrimary],
                ['muted', colors.textMuted],
                ['success', colors.success],
                ['warning', colors.warning],
                ['error', colors.error],
              ] as const
            ).map(([name, hex]) => (
              <View key={name} style={styles.swatch}>
                <View style={[styles.swatchColor, { backgroundColor: hex }]} />
                <Text style={styles.swatchName}>{name}</Text>
                <Text style={styles.swatchHex}>{hex}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Button">
          <View style={styles.stack}>
            <CtaButton label="Primary (braise)" onPress={noop} variant="primary" size="lg" />
            <CtaButton label="Pro (lagune)" onPress={noop} variant="pro" />
            <CtaButton label="Secondary" onPress={noop} variant="secondary" />
            <CtaButton label="Ghost" onPress={noop} variant="ghost" />
            <CtaButton label="Danger" onPress={noop} variant="danger" />
            <CtaButton label="Ink (legacy Accueil)" onPress={noop} variant="ink" />
            <CtaButton label="Loading" onPress={noop} loading />
          </View>
        </Section>

        <Section title="Card / ArchCard">
          <SurfaceCard hairline elevated>
            <BraiseText variant="h3">Surface élevée</BraiseText>
            <FadingRule inset />
            <BraiseText variant="bodySmall" muted>
              Filet braise + fading rule
            </BraiseText>
          </SurfaceCard>
          <View style={styles.gap} />
          <ArchCard>
            <BraiseText variant="h3">ArchCard</BraiseText>
            <BraiseText variant="bodySmall" muted>
              Silhouette porte 24 / 10
            </BraiseText>
          </ArchCard>
        </Section>

        <Section title="TextField / Search / Stepper / Segment">
          <TextField label="Email" placeholder="vous@exemple.com" />
          <TextField label="Erreur" error="Numéro à 9 chiffres, sans indicatif" defaultValue="12" />
          <SearchField value={search} onChangeText={setSearch} />
          <Stepper value={qty} onChange={setQty} min={1} max={8} />
          <SegmentedControl
            options={[
              { value: 'a', label: 'À venir' },
              { value: 'b', label: 'Passés' },
            ]}
            value={segment}
            onChange={setSegment}
          />
        </Section>

        <Section title="Badge / KPI">
          <View style={styles.rowWrap}>
            <Badge label="Catégorie" tone="neutral" />
            <Badge label="Ce soir" tone="accent" />
            <Badge label="Publié" tone="pro" />
            <Badge label="Payé" tone="success" />
            <Badge label="Attente" tone="warning" />
            <Badge label="Expiré" tone="error" />
          </View>
          <View style={styles.kpiRow}>
            <Kpi label="Recettes" value="482 000" delta="↑ 12 %" deltaTone="success" featured />
            <Kpi label="Entrées" value={null} />
          </View>
        </Section>

        <Section title="Hairline">
          <EmberHairline />
          <View style={styles.gap} />
          <FadingRule />
        </Section>

        <Section title="Empty / Loading / Error">
          <SurfaceCard>
            <EmptyState
              title="Vos accès apparaîtront ici."
              description="Explorez une expérience pour commencer."
              actionLabel="Explorer"
              onAction={noop}
            />
          </SurfaceCard>
          <View style={styles.gap} />
          <SurfaceCard>
            <LoadingState message="Chargement INVORA…" />
          </SurfaceCard>
          <View style={styles.gap} />
          <SurfaceCard>
            <ErrorState message="Connexion perdue. Vérifiez le réseau." onRetry={noop} />
          </SurfaceCard>
        </Section>

        <Section title="Ticket / QRFrame">
          <TicketDocument>
            <TicketTitle>Miseeee visite</TicketTitle>
            <TicketMeta text="Misuee · 20 août · 19:00" />
            <AccessCode code="INV-8842-QX" />
          </TicketDocument>
          <View style={styles.gap} />
          <QRFrame size={180}>
            <View style={styles.qrPlaceholder}>
              <Text style={styles.qrPlaceholderText}>QR</Text>
            </View>
          </QRFrame>
        </Section>

        <Section title="ScannerVerdict">
          <View style={styles.stack}>
            <CtaButton label="Aperçu VALIDÉ" onPress={() => setShowVerdict('valid')} variant="secondary" />
            <CtaButton label="Aperçu REFUSÉ" onPress={() => setShowVerdict('denied')} variant="danger" />
          </View>
          <View style={styles.verdictPreview}>
            <ScannerVerdict
              kind="pending"
              title="EN ATTENTE"
              subtitle="Hors ligne — scans en file"
              layout="banner"
            />
          </View>
        </Section>
      </View>

      {showVerdict ? (
        <View style={styles.verdictOverlay}>
          <ScannerVerdict
            kind={showVerdict}
            title={showVerdict === 'valid' ? 'VALIDÉ' : 'REFUSÉ'}
            subtitle={
              showVerdict === 'valid'
                ? 'Démo visuelle · type · entrée 1 sur 2'
                : 'Motif serveur (ex. déjà utilisé)'
            }
            layout="fullscreen"
          />
          <View style={styles.verdictDismiss}>
            <CtaButton label="Fermer" onPress={() => setShowVerdict(null)} variant="inverse" />
          </View>
        </View>
      ) : null}
    </MobileShell>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  useTheme();
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    gap: spacing.sectionGap,
    paddingBottom: 48,
  },
  section: { gap: spacing.sectionHeaderToContent },
  sectionTitle: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 11,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  paletteGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  swatch: {
    width: '23%',
    borderRadius: radius.packageMd,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 8,
    backgroundColor: colors.surface,
  },
  swatchColor: { aspectRatio: 1, borderRadius: 8 },
  swatchName: { marginTop: 4, fontSize: 10, color: colors.textPrimary, fontFamily: fonts.sans },
  swatchHex: { fontSize: 9, color: colors.textMuted, fontFamily: fonts.mono },
  stack: { gap: 8 },
  gap: { height: 12 },
  mt: { marginTop: 8 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kpiRow: { flexDirection: 'row', gap: 12 },
  qrPlaceholder: {
    flex: 1,
    alignSelf: 'stretch',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInteractive,
    borderRadius: 8,
  },
  qrPlaceholderText: {
    fontFamily: fonts.monoSemiBold,
    color: colors.textMuted,
  },
  verdictPreview: { marginTop: 8 },
  verdictOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
  },
  verdictDismiss: {
    position: 'absolute',
    bottom: 48,
    left: 20,
    right: 20,
  },
}));
