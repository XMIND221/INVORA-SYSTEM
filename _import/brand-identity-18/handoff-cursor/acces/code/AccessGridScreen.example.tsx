// EXAMPLE ONLY — shows how to wire the grid + sheet. Plug into the app's existing screen/route
// instead of creating a new one. Replace getPassData with the real pass data (holder, serial, status, QR).
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ACCESS_GROUPS, ACCESS_TYPES, AccessType, FONT, INK } from './accessTheme';
import { AccessTile } from './AccessTile';
import { AccessDetailSheet } from './AccessDetailSheet';
import type { PassData } from './AccessPass';

type Filter = 'all' | 'guest' | 'team';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Tous' },
  { id: 'guest', label: 'Accès invités' },
  { id: 'team', label: 'Badges équipe' },
];
const GAP = 16;
const PAD = 20;

export default function AccessGridScreen() {
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState<Filter>('all');
  const [sel, setSel] = useState<number | null>(null);
  const cols = width >= 1000 ? 3 : width >= 680 ? 2 : 1;
  const tileW = (width - PAD * 2 - GAP * (cols - 1)) / cols;

  const sections = useMemo(
    () => ACCESS_GROUPS.filter((g) => filter === 'all' || g.id === filter).map((g) => ({ ...g, items: g.keys.map((k) => ACCESS_TYPES.find((t) => t.key === k)!) })),
    [filter],
  );

  const openType = (t: AccessType) => setSel(ACCESS_TYPES.indexOf(t));

  // TODO(Cursor): replace with real data from the attendee's pass. Keep the app's existing QR component and token.
  const getPassData = (t: AccessType): PassData => ({
    eventTitle: 'Gala privé · Maison Diallo',
    eventWhen: 'Sam. 21 juin 2026 · 20:00 · Dakar',
    holderName: 'Awa Sarr',
    holderInitials: 'AS',
    serial: 'INV-' + (4210 + (t.order - 1) * 37),
    status: 'active',
    qr: <Text style={{ fontFamily: FONT.mono, color: INK.night }}>QR</Text>,
  });

  let running = 0;
  return (
    <View style={{ flex: 1, backgroundColor: INK.deep }}>
      <ScrollView contentContainerStyle={{ padding: PAD, gap: 22 }}>
        <View style={s.filters}>
          {FILTERS.map((f) => {
            const on = f.id === filter;
            return (
              <Pressable key={f.id} onPress={() => setFilter(f.id)} style={[s.filter, on ? s.filterOn : null]} accessibilityRole="button" accessibilityState={{ selected: on }}>
                <Text style={[s.filterText, { color: on ? INK.night : INK.sub }]}>{f.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {sections.map((g, gi) => (
          <View key={g.id} style={{ gap: 16, paddingTop: gi ? 12 : 0 }}>
            <View style={s.head}>
              <Text style={s.headTitle}>{g.title}</Text>
              <View style={s.count}><Text style={s.countText}>{g.items.length}</Text></View>
              <Text style={s.headSub} numberOfLines={1}>{g.subtitle}</Text>
            </View>
            <View style={s.grid}>
              {g.items.map((t) => (
                <View key={t.key} style={{ width: tileW }}>
                  <AccessTile type={t} index={running++} onPress={openType} />
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>

      <AccessDetailSheet
        types={ACCESS_TYPES}
        index={sel}
        onIndexChange={setSel}
        onClose={() => setSel(null)}
        getPassData={getPassData}
        onAssign={(t) => { /* TODO(Cursor): existing assign flow / route */ }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filter: { height: 42, paddingHorizontal: 18, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center' },
  filterOn: { backgroundColor: INK.text, borderColor: INK.text },
  filterText: { fontFamily: FONT.semibold, fontSize: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headTitle: { fontFamily: FONT.bold, fontSize: 22, letterSpacing: -0.44, color: INK.text },
  count: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.07)' },
  countText: { fontFamily: FONT.mono, fontSize: 12, color: INK.sub },
  headSub: { flex: 1, fontFamily: FONT.regular, fontSize: 14, color: INK.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
});
