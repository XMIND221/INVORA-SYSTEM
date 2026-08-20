import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { CardModel } from './types';
import {
  CardShineOverlay,
  HoloSheenOverlay,
  overlaysForFamily,
  PulseDot,
  ScanlineOverlay,
} from './signature-card-animations';
import {
  accentOf,
  Barcode,
  CardFooterRow,
  CardHeaderRow,
  Field,
  HolderPhoto,
  shade,
  ZoneChip,
} from './signature-primitives';

export type FamilyRenderProps = {
  model: CardModel;
  qrValue: string;
  scale: number;
  cardW: number;
  cardH: number;
};

function Frame({ model, scale, cardW, cardH, children }: FamilyRenderProps & { children: React.ReactNode }) {
  const u = model.universe;
  const accent = accentOf(model);
  const family = model.spec.family;
  const overlays = overlaysForFamily(family);

  return (
    <View style={[frameStyles.root, { width: cardW, height: cardH, borderRadius: 22 * scale, shadowColor: accent }]}>
      <LinearGradient
        colors={[shade(u.bgSolid, 18), u.bgSolid, shade(u.bgSolid, -10)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -90 * scale,
          right: -60 * scale,
          width: 220 * scale,
          height: 220 * scale,
          borderRadius: 110 * scale,
          backgroundColor: `${accent}33`,
          opacity: 0.55,
        }}
      />
      {overlays.includes('holo') ? <HoloSheenOverlay /> : null}
      {overlays.includes('scanline') ? <ScanlineOverlay accent={accent} /> : null}
      {overlays.includes('shine') ? <CardShineOverlay width={cardW} height={cardH} /> : null}
      <View style={frameStyles.content}>{children}</View>
    </View>
  );
}

function bodyPad(scale: number) {
  return 20 * scale;
}

function qrCap(cardW: number) {
  return cardW * 0.4;
}

export function VerticalPass(props: FamilyRenderProps) {
  const { model, qrValue, scale } = props;
  const { holder, spec, eventName } = model;
  const u = model.universe;
  const accent = accentOf(model);
  const text = u.text;
  const muted = u.textMuted;
  const line = u.line;
  const pad = bodyPad(scale);

  return (
    <Frame {...props}>
      <View style={[frameStyles.column, { padding: pad }]}>
        <CardHeaderRow
          right={spec.category === 'ticket' ? 'E-TICKET' : 'ACCESS PASS'}
          scale={scale}
          text={text}
          muted={muted}
        />

        <View style={{ marginTop: 20 * scale, flexShrink: 1 }}>
          <Text style={[t.mono, { fontSize: 9 * scale, color: muted, letterSpacing: 1.6 * scale }]} numberOfLines={1}>
            {eventName.toUpperCase()}
          </Text>
          <Text style={[t.display, { fontSize: Math.min(42 * scale, props.cardW * 0.14), color: text, marginTop: 6 * scale, lineHeight: Math.min(38 * scale, props.cardW * 0.13) }]} numberOfLines={2}>
            {spec.label.toUpperCase()}
          </Text>
          <Text style={[t.display, { fontSize: 13 * scale, color: accent, marginTop: 4 * scale, fontWeight: '600' }]} numberOfLines={1}>
            {spec.tagline}
          </Text>
        </View>

        <View style={[t.row, { marginTop: 16 * scale, gap: 8 * scale }]}>
          <Field label="Titulaire" value={holder?.name} color={text} muted={muted} scale={scale} />
          <Field label={spec.category === 'ticket' ? 'Place' : 'Porte'} value={holder?.seat ?? holder?.gate} color={text} muted={muted} scale={scale} align="right" />
        </View>

        <View style={{ marginVertical: 14 * scale, borderTopWidth: 2, borderStyle: 'dashed', borderColor: line }} />

        <View style={{ marginTop: 'auto' }}>
          <CardFooterRow
            qrValue={qrValue}
            qrSize={74 * scale}
            maxQrBox={qrCap(props.cardW)}
            left={
              <View>
                <Text style={[t.mono, { fontSize: 8 * scale, color: muted, letterSpacing: 1.4 * scale }]}>ID UNIQUE</Text>
                <Text style={[t.mono, { fontSize: 10 * scale, color: text, marginTop: 2 * scale }]} numberOfLines={1}>{holder?.uid ?? '—'}</Text>
                <View style={{ marginTop: 6 * scale }}>
                  <Barcode value={holder?.uid ?? spec.key} width={Math.min(120 * scale, props.cardW * 0.38)} height={22 * scale} color={accent} />
                </View>
              </View>
            }
          />
        </View>
      </View>
    </Frame>
  );
}

export function GlassCard(props: FamilyRenderProps) {
  const { model, qrValue, scale } = props;
  const { holder, spec, eventName } = model;
  const u = model.universe;
  const text = u.text;
  const muted = u.textMuted;
  const line = u.line;

  return (
    <Frame {...props}>
      <View style={[frameStyles.column, { margin: 10 * scale, borderRadius: 16 * scale, borderWidth: 1, borderColor: `${text}18`, backgroundColor: `${text}0A`, padding: 16 * scale }]}>
        <CardHeaderRow right={eventName} scale={scale} text={text} muted={muted} />
        <View style={{ flex: 1, justifyContent: 'flex-end', marginTop: 12 * scale }}>
          <Text style={[t.display, { fontSize: Math.min(28 * scale, props.cardW * 0.1), color: text }]} numberOfLines={1}>
            {spec.label.toUpperCase()}
          </Text>
          <Text style={[t.mono, { fontSize: 9 * scale, color: muted, marginTop: 4 * scale }]} numberOfLines={1}>
            {spec.tagline?.toUpperCase()}
          </Text>
          <View style={{ height: 10 * scale }} />
          <Field label="Titulaire" value={holder?.name} color={text} muted={muted} scale={scale} />
          <View style={{ height: 4 * scale }} />
          <Field label="Place" value={holder?.seat} color={text} muted={muted} scale={scale} />
          <View style={{ marginTop: 10 * scale }}>
            <CardFooterRow
              qrValue={qrValue}
              qrSize={68 * scale}
              maxQrBox={qrCap(props.cardW)}
              left={<View />}
            />
          </View>
        </View>
      </View>
    </Frame>
  );
}

export function MediaBadge(props: FamilyRenderProps) {
  const { model, qrValue, scale } = props;
  const { holder, spec, eventName } = model;
  const u = model.universe;
  const text = u.text;
  const muted = u.textMuted;
  const accent = accentOf(model);
  const headerH = Math.min(190 * scale, props.cardH * 0.42);

  return (
    <Frame {...props}>
      <View style={[frameStyles.column]}>
        <View style={{ height: headerH, backgroundColor: `${accent}33`, justifyContent: 'space-between', padding: 14 * scale }}>
          <View style={t.row}>
            <Text style={[t.display, { color: text, fontSize: 11 * scale, letterSpacing: 3 }]}>INVORA</Text>
            <View style={{ backgroundColor: accent, paddingHorizontal: 8 * scale, paddingVertical: 3 * scale, borderRadius: 6 * scale }}>
              <Text style={[t.mono, { fontSize: 8 * scale, color: '#0b0d10', fontWeight: '700' }]}>{spec.clearance}</Text>
            </View>
          </View>
          <Text style={[t.display, { fontSize: Math.min(36 * scale, props.cardW * 0.12), color: text, lineHeight: Math.min(32 * scale, props.cardW * 0.11) }]} numberOfLines={2}>
            {spec.label.toUpperCase()}
          </Text>
        </View>
        <View style={{ padding: 14 * scale, flex: 1, justifyContent: 'space-between' }}>
          <View>
            <Text style={[t.mono, { fontSize: 8.5 * scale, color: accent, letterSpacing: 1.2 * scale }]} numberOfLines={2}>
              {spec.tagline?.toUpperCase()} · {eventName.toUpperCase()}
            </Text>
            <View style={{ height: 8 * scale }} />
            <Field label="Titulaire" value={holder?.name} color={text} muted={muted} scale={scale} />
            <View style={{ height: 4 * scale }} />
            <Field label="Média / Organisation" value={holder?.title} color={text} muted={muted} scale={scale} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 * scale }}>
              {spec.zones.slice(0, 4).map((z) => (
                <ZoneChip key={z} label={z} accent={accent} color={text} scale={scale} />
              ))}
            </View>
          </View>
          <CardFooterRow
            qrValue={qrValue}
            qrSize={62 * scale}
            maxQrBox={qrCap(props.cardW)}
            left={
              <View>
                <Text style={[t.mono, { fontSize: 8 * scale, color: muted }]}>ID</Text>
                <Text style={[t.mono, { fontSize: 10 * scale, color: text }]} numberOfLines={1}>{holder?.uid ?? '—'}</Text>
              </View>
            }
          />
        </View>
      </View>
    </Frame>
  );
}

export function PrestigeCard(props: FamilyRenderProps) {
  const { model, qrValue, scale } = props;
  const { holder, spec, eventName, universe } = model;
  const u = model.universe;
  const text = u.text;
  const muted = u.textMuted;
  const accent = accentOf(model);

  return (
    <Frame {...props}>
      <View style={[frameStyles.column, { padding: 18 * scale, margin: 10 * scale, borderWidth: 1.5, borderColor: `${accent}66`, borderRadius: 14 * scale }]}>
        <CardHeaderRow
          right={spec.category === 'ticket' ? 'PREMIUM TICKET' : 'PRIVILEGE ACCESS'}
          scale={scale}
          text={text}
          muted={muted}
        />
        <View style={{ marginTop: 12 * scale }}>
          <Text style={[t.display, { fontSize: Math.min(34 * scale, props.cardW * 0.11), color: accent, lineHeight: Math.min(32 * scale, props.cardW * 0.1) }]} numberOfLines={1}>
            {spec.label.toUpperCase()}
          </Text>
          <Text style={[t.display, { fontSize: 11 * scale, color: text, marginTop: 4 * scale, letterSpacing: 1.2 * scale }]} numberOfLines={2}>
            {spec.tagline} · {eventName}
          </Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <View style={[t.row, { gap: 12 * scale, marginBottom: 8 * scale }]}>
            <Field label="Titulaire" value={holder?.name} color={text} muted={muted} scale={scale} />
            <Field label={spec.category === 'ticket' ? 'Place' : 'Habilitation'} value={holder?.seat ?? spec.clearance} color={text} muted={muted} scale={scale} align="right" />
          </View>
          <CardFooterRow
            qrValue={qrValue}
            qrSize={60 * scale}
            maxQrBox={qrCap(props.cardW)}
            left={
              <Text style={[t.mono, { fontSize: 8 * scale, color: muted }]} numberOfLines={1}>
                {holder?.uid ?? '—'} · {universe.label.toUpperCase()}
              </Text>
            }
          />
        </View>
      </View>
    </Frame>
  );
}

export function ExecutivePass(props: FamilyRenderProps) {
  const { model, qrValue, scale } = props;
  const { holder, spec, eventName } = model;
  const u = model.universe;
  const text = u.text;
  const muted = u.textMuted;
  const accent = accentOf(model);

  return (
    <Frame {...props}>
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6 * scale, backgroundColor: accent }} />
      <View style={[frameStyles.column, { paddingLeft: 24 * scale, paddingRight: 18 * scale, paddingVertical: 16 * scale }]}>
        <CardHeaderRow right={eventName.toUpperCase()} scale={scale} text={text} muted={muted} />
        <View style={{ flexDirection: 'row', gap: 12 * scale, marginTop: 12 * scale, alignItems: 'center' }}>
          <HolderPhoto name={holder?.name} size={56 * scale} scale={scale} accent={accent} text={text} line={u.line} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[t.display, { fontSize: Math.min(22 * scale, props.cardW * 0.08), color: text }]} numberOfLines={1}>
              {spec.label.toUpperCase()}
            </Text>
            <Text style={[t.mono, { fontSize: 9 * scale, color: accent, marginTop: 3 * scale }]} numberOfLines={1}>
              {spec.tagline?.toUpperCase()}
            </Text>
          </View>
        </View>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <CardFooterRow
            qrValue={qrValue}
            qrSize={58 * scale}
            maxQrBox={qrCap(props.cardW)}
            left={
              <View>
                <Field label="Titulaire" value={holder?.name} color={text} muted={muted} scale={scale} />
                <View style={{ height: 4 * scale }} />
                <Field label="Organisation" value={holder?.title} color={text} muted={muted} scale={scale} />
              </View>
            }
          />
        </View>
      </View>
    </Frame>
  );
}

export function OperationalCard(props: FamilyRenderProps) {
  const { model, qrValue, scale } = props;
  const { holder, spec, eventName } = model;
  const u = model.universe;
  const text = u.text;
  const muted = u.textMuted;
  const accent = accentOf(model);
  const bandH = Math.min(140 * scale, props.cardH * 0.34);

  return (
    <Frame {...props}>
      <LinearGradient
        colors={[accent, shade(accent, 20)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: bandH }}
      />
      <View style={[frameStyles.column, { padding: 18 * scale }]}>
        <View style={t.row}>
          <Text style={[t.display, { color: '#0b0d10', fontSize: 11 * scale, letterSpacing: 3 }]}>INVORA</Text>
          <View style={{ backgroundColor: text, paddingHorizontal: 6 * scale, paddingVertical: 2 * scale, borderRadius: 4 * scale, maxWidth: '55%' }}>
            <Text style={[t.mono, { fontSize: 8 * scale, color: '#0b0d10', fontWeight: '700' }]} numberOfLines={1}>
              OPS · {spec.clearance}
            </Text>
          </View>
        </View>
        <Text style={[t.display, { fontSize: Math.min(38 * scale, props.cardW * 0.13), color: '#0b0d10', marginTop: 10 * scale, lineHeight: Math.min(34 * scale, props.cardW * 0.12) }]} numberOfLines={1}>
          {spec.label.toUpperCase()}
        </Text>
        <Text style={[t.mono, { fontSize: 8.5 * scale, color: '#0b0d10', opacity: 0.85, marginTop: 4 * scale }]} numberOfLines={2}>
          {spec.tagline?.toUpperCase()} · {eventName.toUpperCase()}
        </Text>
        <View style={{ marginTop: 16 * scale, flex: 1 }}>
          <Field label="Titulaire" value={holder?.name} color={text} muted={muted} scale={scale} />
          <Text style={[t.mono, { fontSize: 8 * scale, color: muted, marginTop: 10 * scale, marginBottom: 4 * scale }]}>ZONES AUTORISÉES</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {spec.zones.slice(0, 4).map((z) => (
              <ZoneChip key={z} label={z} accent={accent} color={text} scale={scale} />
            ))}
          </View>
        </View>
        <CardFooterRow
          qrValue={qrValue}
          qrSize={66 * scale}
          maxQrBox={qrCap(props.cardW)}
          left={<Text style={[t.mono, { fontSize: 10 * scale, color: text }]} numberOfLines={1}>{holder?.uid ?? '—'}</Text>}
        />
      </View>
    </Frame>
  );
}

export function HolographicCard(props: FamilyRenderProps) {
  const { model, qrValue, scale } = props;
  const { holder, spec, eventName } = model;
  const u = model.universe;
  const text = u.text;
  const muted = u.textMuted;
  const accent = accentOf(model);

  return (
    <Frame {...props}>
      <View style={[frameStyles.column, { padding: 18 * scale }]}>
        <CardHeaderRow right={`HOLO · ${spec.tagline?.toUpperCase() ?? ''}`} scale={scale} text={text} muted={accent} />
        <Text style={[t.display, { fontSize: Math.min(36 * scale, props.cardW * 0.11), color: text, marginTop: 10 * scale, lineHeight: Math.min(32 * scale, props.cardW * 0.1) }]} numberOfLines={1}>
          {spec.label.toUpperCase()}
        </Text>
        <Text style={[t.mono, { fontSize: 8.5 * scale, color: muted, marginTop: 4 * scale }]} numberOfLines={1}>
          {eventName.toUpperCase()}
        </Text>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <View style={[t.row, { gap: 10 * scale, marginBottom: 8 * scale }]}>
            <Field label="Titulaire" value={holder?.name} color={text} muted={muted} scale={scale} />
            <Field label="Accès" value={holder?.seat} color={text} muted={muted} scale={scale} align="right" />
          </View>
          <CardFooterRow qrValue={qrValue} qrSize={62 * scale} maxQrBox={qrCap(props.cardW)} left={<View />} />
        </View>
      </View>
    </Frame>
  );
}

export function AccessControlCard(props: FamilyRenderProps) {
  const { model, qrValue, scale } = props;
  const { holder, spec, eventName, universe } = model;
  const u = model.universe;
  const text = u.text;
  const muted = u.textMuted;
  const accent = accentOf(model);
  const clearanceSize = Math.min(52 * scale, props.cardW * 0.17);

  return (
    <Frame {...props}>
      <View style={[frameStyles.column, { padding: 18 * scale }]}>
        <View style={t.row}>
          <Text style={[t.display, { color: text, fontSize: 11 * scale, letterSpacing: 3 }]}>INVORA</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 * scale }}>
            <PulseDot color={accent} size={8 * scale} />
            <Text style={[t.mono, { fontSize: 9 * scale, color: text }]}>ACTIF</Text>
          </View>
        </View>
        <Text style={[t.mono, { fontSize: 9 * scale, color: muted, marginTop: 14 * scale, letterSpacing: 1.6 * scale }]}>
          NIVEAU D'HABILITATION
        </Text>
        <Text style={[t.display, { fontSize: clearanceSize, color: accent, lineHeight: clearanceSize * 0.9, marginTop: 2 * scale }]} numberOfLines={1}>
          {spec.clearance}
        </Text>
        <Text style={[t.display, { fontSize: Math.min(20 * scale, props.cardW * 0.07), color: text, marginTop: 6 * scale }]} numberOfLines={1}>
          {spec.label.toUpperCase()}
        </Text>
        <View style={{ marginTop: 10 * scale, padding: 10 * scale, borderRadius: 10 * scale, borderWidth: 1, borderColor: u.line, backgroundColor: `${text}08`, gap: 5 * scale }}>
          <View style={t.row}>
            <Text style={[t.mono, { fontSize: 8.5 * scale, color: muted }]}>OPÉRATEUR</Text>
            <Text style={[t.mono, { fontSize: 8.5 * scale, color: text, flex: 1, textAlign: 'right' }]} numberOfLines={1}>{holder?.name ?? '—'}</Text>
          </View>
          <View style={t.row}>
            <Text style={[t.mono, { fontSize: 8.5 * scale, color: muted }]}>ÉVÉNEMENT</Text>
            <Text style={[t.mono, { fontSize: 8.5 * scale, color: text, flex: 1, textAlign: 'right' }]} numberOfLines={1}>{eventName}</Text>
          </View>
          <View style={t.row}>
            <Text style={[t.mono, { fontSize: 8.5 * scale, color: muted }]}>PÉRIMÈTRE</Text>
            <Text style={[t.mono, { fontSize: 8.5 * scale, color: text, flex: 1, textAlign: 'right' }]} numberOfLines={1}>{universe.label}</Text>
          </View>
        </View>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <CardFooterRow
            qrValue={qrValue}
            qrSize={60 * scale}
            maxQrBox={qrCap(props.cardW)}
            left={<Text style={[t.mono, { fontSize: 10 * scale, color: text }]} numberOfLines={1}>{holder?.uid ?? '—'}</Text>}
          />
        </View>
      </View>
    </Frame>
  );
}

const FAMILY_RENDERERS = {
  vertical: VerticalPass,
  glass: GlassCard,
  media: MediaBadge,
  prestige: PrestigeCard,
  executive: ExecutivePass,
  operational: OperationalCard,
  holographic: HolographicCard,
  access: AccessControlCard,
} as const;

export function renderSignatureFamily(props: FamilyRenderProps) {
  const Component = FAMILY_RENDERERS[props.model.spec.family];
  return <Component {...props} />;
}

const frameStyles = StyleSheet.create({
  root: {
    overflow: 'hidden',
    shadowOpacity: 0.35,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
    elevation: 10,
  },
  content: { flex: 1, zIndex: 2 },
  column: { flex: 1 },
});

const t = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  display: { fontFamily: 'SpaceGrotesk_700Bold' },
  mono: { fontFamily: 'Inter_500Medium' },
});
