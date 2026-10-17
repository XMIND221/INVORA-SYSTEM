import { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { AccessDetailSheet } from '@/components/access-catalog/AccessDetailSheet';
import { AccessTile } from '@/components/access-catalog/AccessTile';
import { ACCESS_SCREEN, ACCESS_TYPES, type AccessType } from '@/lib/access-catalog/accessTheme';

type Props = {
  holder?: { name: string; event: string };
  onAssign?: (type: AccessType) => void;
};

function initials(name?: string) {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (!parts.length) return '—';
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

/** Grille officielle des 17 accès, dans l’ordre du pack. */
export function OfficialAccessGrid({ holder, onAssign }: Props) {
  const { width } = useWindowDimensions();
  const cols = width >= 1100 ? 3 : width >= 700 ? 2 : 1;
  const gap = 16;
  const [sel, setSel] = useState<number | null>(null);

  return (
    <View style={{ backgroundColor: ACCESS_SCREEN, borderRadius: 24, padding: 16, gap }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
        {ACCESS_TYPES.map((type, i) => (
          <View key={type.key} style={{ width: cols === 1 ? '100%' : `${(100 - (cols - 1) * 2) / cols}%` }}>
            <AccessTile type={type} index={i} onPress={() => setSel(i)} />
          </View>
        ))}
      </View>
      <AccessDetailSheet
        types={ACCESS_TYPES}
        index={sel}
        onIndexChange={setSel}
        onClose={() => setSel(null)}
        story={{
          eventTitle: holder?.event?.trim() || 'Événement',
          organizerName: holder?.name?.trim() || null,
        }}
        getPassData={(type) => ({
          eventTitle: holder?.event?.trim() || '—',
          eventWhen: '—',
          holderName: holder?.name?.trim() || '—',
          holderInitials: initials(holder?.name),
          serial: type.num,
          status: 'active',
          qr: null,
        })}
        onAssign={
          onAssign
            ? (type) => {
                onAssign(type);
                setSel(null);
              }
            : undefined
        }
      />
    </View>
  );
}
