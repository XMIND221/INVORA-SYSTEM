import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import Svg, { Circle, Ellipse, Line, Path, Polygon, Rect } from 'react-native-svg';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import { fonts, radius } from '@/constants/theme';
import {
  PRESTIGE_LEVEL_ORDER,
  PRESTIGE_TIERS,
  prestigeFoilBackground,
  prestigeSignatureLabel,
  type PrestigeEmblem,
  type PrestigeMotifKind,
  type PrestigeTierTheme,
} from '@/lib/access-identity/prestige-theme';
import type { AccessPassLiveFields, PassType } from '@/lib/access-identity/types';

/**
 * Port fidèle de `AccessCard.tsx` (ZIP access-prestige-palette-main).
 * 340×580, motifs, foil, privilege/zone, level, QR premium.
 */

export type OfficialAccessPassSize = 'sm' | 'md' | 'lg';

type Props = {
  type: PassType;
  live: AccessPassLiveFields;
  size?: OfficialAccessPassSize;
  style?: StyleProp<ViewStyle>;
};

const WIDTH_BY_SIZE: Record<OfficialAccessPassSize, number> = { sm: 190, md: 260, lg: 330 };
const ASPECT = 340 / 580;

function initialsFromName(name: string, fallback: string): string {
  const trimmed = name.trim();
  if (!trimmed) return fallback;
  return trimmed
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0] ?? '')
    .join('')
    .toUpperCase();
}

function Motif({ kind, accent }: { kind: PrestigeMotifKind; accent: string }) {
  const common = { width: '100%' as const, height: '100%' as const, style: StyleSheet.absoluteFillObject };
  switch (kind) {
    case 'guilloche':
      return (
        <Svg {...common} viewBox="0 0 400 600" preserveAspectRatio="none" opacity={0.18}>
          {Array.from({ length: 24 }).map((_, i) => (
            <Ellipse
              key={i}
              cx="200"
              cy="300"
              rx={40 + i * 10}
              ry={80 + i * 14}
              fill="none"
              stroke={accent}
              strokeWidth={0.4}
              transform={`rotate(${i * 7.5} 200 300)`}
            />
          ))}
        </Svg>
      );
    case 'grid':
      return (
        <Svg {...common} viewBox="0 0 400 600" opacity={0.16}>
          {Array.from({ length: 20 }).map((_, i) => (
            <Line key={`v${i}`} x1={i * 20} y1="0" x2={i * 20} y2="600" stroke={accent} strokeWidth={0.5} />
          ))}
          {Array.from({ length: 30 }).map((_, i) => (
            <Line key={`h${i}`} x1="0" y1={i * 20} x2="400" y2={i * 20} stroke={accent} strokeWidth={0.5} />
          ))}
        </Svg>
      );
    case 'chevron':
      return (
        <Svg {...common} viewBox="0 0 400 600" opacity={0.15}>
          {Array.from({ length: 30 }).map((_, i) => (
            <Path
              key={i}
              d={`M-20 ${i * 30} L200 ${i * 30 + 60} L420 ${i * 30}`}
              stroke={accent}
              strokeWidth={1}
              fill="none"
            />
          ))}
        </Svg>
      );
    case 'topo':
    case 'wave':
      return (
        <Svg {...common} viewBox="0 0 400 600" opacity={0.2}>
          {Array.from({ length: 12 }).map((_, i) => (
            <Path
              key={i}
              d={`M0 ${150 + i * 40} Q100 ${110 + i * 40} 200 ${150 + i * 40} T400 ${150 + i * 40}`}
              stroke={accent}
              strokeWidth={1}
              fill="none"
            />
          ))}
        </Svg>
      );
    case 'circuit':
      return (
        <Svg {...common} viewBox="0 0 400 600" opacity={0.22}>
          {Array.from({ length: 10 }).flatMap((_, x) =>
            Array.from({ length: 15 }).map((_, y) => (
              <Circle key={`${x}-${y}`} cx={20 + x * 40} cy={20 + y * 40} r={1.6} fill={accent} />
            )),
          )}
        </Svg>
      );
    case 'filmstrip':
      return (
        <Svg {...common} viewBox="0 0 400 600" opacity={0.5}>
          <Rect x="0" y="0" width="22" height="600" fill="#0a0a0a" />
          <Rect x="378" y="0" width="22" height="600" fill="#0a0a0a" />
          {Array.from({ length: 18 }).map((_, i) => (
            <Rect key={i} x="4" y={10 + i * 34} width="14" height="22" rx="2" fill="#fff" opacity={0.85} />
          ))}
        </Svg>
      );
    case 'rays':
      return (
        <Svg {...common} viewBox="0 0 400 600" opacity={0.18}>
          {Array.from({ length: 60 }).map((_, i) => (
            <Line
              key={i}
              x1="200"
              y1="-200"
              x2="200"
              y2="800"
              stroke={accent}
              strokeWidth={0.5}
              transform={`rotate(${i * 6} 200 300)`}
            />
          ))}
        </Svg>
      );
    case 'honeycomb':
      return (
        <Svg {...common} viewBox="0 0 400 600" opacity={0.16}>
          {Array.from({ length: 12 }).flatMap((_, row) =>
            Array.from({ length: 14 }).map((_, col) => (
              <Polygon
                key={`${row}-${col}`}
                points="14,2 26,9 26,23 14,30 2,23 2,9"
                fill="none"
                stroke={accent}
                strokeWidth={0.6}
                transform={`translate(${col * 28 + (row % 2) * 14} ${row * 26})`}
              />
            )),
          )}
        </Svg>
      );
    case 'lens':
      return (
        <Svg {...common} viewBox="0 0 400 600" opacity={0.18}>
          {[40, 80, 120, 160, 200, 240].map((r) => (
            <Circle key={r} cx="200" cy="300" r={r} fill="none" stroke={accent} strokeWidth={0.6} />
          ))}
          <Line x1="0" y1="300" x2="400" y2="300" stroke={accent} strokeWidth={0.5} />
          <Line x1="200" y1="0" x2="200" y2="600" stroke={accent} strokeWidth={0.5} />
        </Svg>
      );
    case 'bars':
      return (
        <Svg {...common} viewBox="0 0 400 600" opacity={0.18}>
          {Array.from({ length: 40 }).map((_, i) => (
            <Rect key={i} x={i * 10} y="0" width="3" height="600" fill={accent} />
          ))}
        </Svg>
      );
    default:
      return (
        <Svg {...common} viewBox="0 0 400 600" opacity={0.18}>
          <Circle cx="200" cy="300" r="80" fill="none" stroke={accent} strokeWidth={0.8} />
          <Circle cx="200" cy="300" r="140" fill="none" stroke={accent} strokeWidth={0.6} />
        </Svg>
      );
  }
}

function EmblemIcon({ kind, color, size }: { kind: PrestigeEmblem; color: string; size: number }) {
  const stroke = { stroke: color, strokeWidth: 1.4, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {kind === 'guest' ? (
        <>
          <Circle cx="12" cy="8" r="3.2" {...stroke} />
          <Path d="M5 20c1.3-3.6 4-5.4 7-5.4S17.7 16.4 19 20" {...stroke} />
        </>
      ) : kind === 'crown' ? (
        <>
          <Path d="M3 17l2-9 4 5 3-8 3 8 4-5 2 9z" {...stroke} />
          <Path d="M4 20h16" {...stroke} />
        </>
      ) : kind === 'diamond' ? (
        <Path d="M6 4h12l4 6-10 11L2 10z" {...stroke} />
      ) : kind === 'shield' ? (
        <Path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" {...stroke} />
      ) : kind === 'heart' ? (
        <Path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" {...stroke} />
      ) : kind === 'scan' ? (
        <>
          <Path d="M4 8V5h3M20 8V5h-3M4 16v3h3M20 16v3h-3" {...stroke} />
          <Rect x="8" y="9" width="8" height="6" {...stroke} />
        </>
      ) : kind === 'mic' ? (
        <>
          <Rect x="9" y="3" width="6" height="11" rx="3" {...stroke} />
          <Path d="M6 12a6 6 0 0012 0M12 18v3" {...stroke} />
        </>
      ) : (
        <Circle cx="12" cy="12" r="7" {...stroke} />
      )}
    </Svg>
  );
}

export function OfficialAccessPass({ type, live, size = 'md', style }: Props) {
  const t: PrestigeTierTheme = PRESTIGE_TIERS[type] ?? PRESTIGE_TIERS.invite;
  const width = WIDTH_BY_SIZE[size];
  const height = Math.round(width / ASPECT);
  const scale = width / 340;
  const holder = live.holderName?.trim() || 'Invité';
  const initials = initialsFromName(holder, t.initials);
  const qrValue = live.qrValue?.trim() || `INVORA:${t.initials}:${live.reference || type}`;
  const serial = (live.reference || `${t.initials}-PASS`).toUpperCase();
  const eventTitle = live.eventTitle?.trim() || 'Événement';
  const dateLabel = [live.dateLabel?.trim(), live.timeLabel?.trim()].filter(Boolean).join(' · ');
  const levelIdx = PRESTIGE_LEVEL_ORDER.indexOf(t.level);
  const foil = prestigeFoilBackground(t.foil);
  const qrSize = Math.max(64, Math.round(108 * scale));
  /** Accès = identité / QR — jamais de photo de couverture (réservée à la Mother Card). */
  const padY = 14 * scale;

  return (
    <View style={[{ width, height, borderRadius: radius.xl, overflow: 'hidden' }, style]}>
      <LinearGradient colors={[t.bgColors[0], t.bgColors[1], t.bgColors[2]]} style={StyleSheet.absoluteFill} />
      <Motif kind={t.motif} accent={t.accent} />
      <LinearGradient colors={foil} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 6, zIndex: 2 }} />

      <View style={[styles.header, { paddingHorizontal: 20 * scale, paddingTop: padY, paddingBottom: 4 * scale }]}>
        <View style={styles.row}>
          <Image
            source={INVORA_BRAND.logoLockup}
            style={{
              width: 72 * scale,
              height: 40 * scale,
              resizeMode: 'contain',
            }}
            accessible={false}
          />
        </View>
        <View style={{ alignItems: 'flex-end', maxWidth: '48%' }}>
          <Text
            numberOfLines={1}
            style={{
              color: t.accent,
              fontFamily: fonts.sansSemiBold,
              fontSize: 7.5 * scale,
              letterSpacing: 1.2 * scale,
              backgroundColor: t.accentSoft,
              overflow: 'hidden',
              paddingHorizontal: 8 * scale,
              paddingVertical: 4 * scale,
              borderRadius: 6 * scale,
            }}
          >
            {t.privilege}
          </Text>
          <Text numberOfLines={1} style={[styles.muted, { fontSize: 7 * scale, marginTop: 3 * scale }]}>
            {t.zone}
          </Text>
        </View>
      </View>

      <View style={[styles.row, { paddingHorizontal: 20 * scale, paddingTop: 18 * scale, gap: 8 * scale }]}>
        <View
          style={{
            width: 34 * scale,
            height: 34 * scale,
            borderRadius: 10 * scale,
            borderWidth: 1,
            borderColor: `${t.accent}40`,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <EmblemIcon kind={t.emblem} color={t.accent} size={18 * scale} />
        </View>
        <Text
          numberOfLines={1}
          style={{
            color: t.accent,
            fontFamily: fonts.sansBold,
            fontSize: (t.label.length > 10 ? 16 : 22) * scale,
            flex: 1,
          }}
        >
          {live.accessTypeLabel?.trim().toUpperCase() || t.label}
        </Text>
      </View>

      <View style={[styles.row, { paddingHorizontal: 20 * scale, paddingTop: 5 * scale, gap: 6 * scale }]}>
        <Text style={[styles.muted, { fontSize: 8 * scale, letterSpacing: 1.6 * scale }]}>LVL</Text>
        {PRESTIGE_LEVEL_ORDER.map((_, i) => (
          <View
            key={i}
            style={{
              width: i <= levelIdx ? 12 * scale : 7 * scale,
              height: 4 * scale,
              borderRadius: 2,
              backgroundColor: i <= levelIdx ? t.accent : 'rgba(255,255,255,0.14)',
            }}
          />
        ))}
        <Text style={{ color: t.accent, fontFamily: fonts.sansSemiBold, fontSize: 8 * scale }}>{t.level}</Text>
      </View>

      <View
        style={{
          marginHorizontal: 20 * scale,
          marginTop: 10 * scale,
          padding: 10 * scale,
          borderRadius: 10 * scale,
          backgroundColor: 'rgba(0,0,0,0.28)',
          borderWidth: 1,
          borderColor: `${t.accent}22`,
        }}
      >
        <Text style={[styles.muted, { fontSize: 7.5 * scale, letterSpacing: 2 * scale }]}>ÉVÉNEMENT</Text>
        <Text numberOfLines={1} style={{ color: '#fff', fontFamily: fonts.sansSemiBold, fontSize: 13 * scale, marginTop: 2 }}>
          {eventTitle}
        </Text>
        {dateLabel ? (
          <Text style={[styles.muted, { fontSize: 8 * scale, marginTop: 2 }]}>{dateLabel}</Text>
        ) : null}
      </View>

      <View style={[styles.row, { paddingHorizontal: 20 * scale, paddingTop: 12 * scale, gap: 10 * scale }]}>
        <View
          style={{
            width: 48 * scale,
            height: 48 * scale,
            borderRadius: 24 * scale,
            borderWidth: 1,
            borderColor: t.accent,
            backgroundColor: t.accent,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: t.textOnAccent, fontFamily: fonts.sansBold, fontSize: 16 * scale }}>{initials}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.muted, { fontSize: 7.5 * scale, letterSpacing: 2 * scale }]}>HOLDER</Text>
          <Text numberOfLines={1} style={{ color: '#fff', fontFamily: fonts.sansSemiBold, fontSize: 14 * scale }}>
            {holder}
          </Text>
          <Text numberOfLines={1} style={[styles.muted, { fontSize: 10 * scale }]}>
            {live.holderRole?.trim() || live.accessTypeLabel || t.sub}
          </Text>
        </View>
      </View>

      <LinearGradient
        colors={['transparent', `${t.accent}99`, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ height: 1, marginHorizontal: 20 * scale, marginVertical: 10 * scale }}
      />

      <View style={[styles.row, { paddingHorizontal: 16 * scale, alignItems: 'center', gap: 10 * scale }]}>
        <View
          style={{
            padding: 8 * scale,
            borderRadius: 14 * scale,
            backgroundColor: t.qrBg,
            borderWidth: 2,
            borderColor: t.accent,
          }}
        >
          <QRCode value={qrValue} size={qrSize} backgroundColor={t.qrBg} color={t.qrFg} ecl="M" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.muted, { fontSize: 7.5 * scale, letterSpacing: 1.6 * scale }]}>SERIAL</Text>
          <Text style={{ color: t.accent, fontFamily: fonts.sansSemiBold, fontSize: 9 * scale }} numberOfLines={2}>
            {serial}
          </Text>
          <Text style={[styles.muted, { fontSize: 7.5 * scale, letterSpacing: 1.6 * scale, marginTop: 6 * scale }]}>
            STATUT
          </Text>
          <Text style={{ color: '#fff', fontFamily: fonts.sansMedium, fontSize: 9 * scale }}>ACTIF · LIVE</Text>
          <Text style={[styles.muted, { fontSize: 7.5 * scale, letterSpacing: 1.6 * scale, marginTop: 6 * scale }]}>
            SÉCURITÉ
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.78)', fontSize: 9 * scale }}>QR · APPAREIL</Text>
        </View>
      </View>

      <View style={[styles.footer, { paddingHorizontal: 16 * scale, paddingBottom: 10 * scale }]}>
        <Text style={{ color: t.accent, fontFamily: fonts.sansSemiBold, fontSize: 7.5 * scale, letterSpacing: 1.4 * scale }}>
          {prestigeSignatureLabel(t.signature)}
        </Text>
        <Text style={[styles.muted, { fontSize: 7.5 * scale }]}>v1.0</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  row: { flexDirection: 'row', alignItems: 'center' },
  brand: { color: '#fff', fontFamily: fonts.sansBold },
  muted: { color: 'rgba(255,255,255,0.5)', fontFamily: fonts.sansMedium },
  footer: {
    marginTop: 'auto',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
