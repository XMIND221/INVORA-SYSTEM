// Exemple d'usage : grille + feuille de détail, navigation précédent / suivant.
import React, { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import AccessTile from './AccessTile';
import AccessDetailSheet from './AccessDetailSheet';
import { ACCESS_TYPES } from './accessTheme';

export default function AccessGridScreen() {
  const { width } = useWindowDimensions();
  const cols = width >= 1100 ? 3 : width >= 700 ? 2 : 1;
  const gap = 16, pad = 20;
  const tileW = (width - pad * 2 - gap * (cols - 1)) / cols;
  const [sel, setSel] = useState<number | null>(null);
  const n = ACCESS_TYPES.length;
  return (
    <>
      <ScrollView style={{ backgroundColor: '#07090D' }} contentContainerStyle={{ padding: pad, flexDirection: 'row', flexWrap: 'wrap', gap }}>
        {ACCESS_TYPES.map((t, i) => (
          <View key={t.key} style={{ width: tileW }}>
            <AccessTile type={t} onPress={() => setSel(i)} />
          </View>
        ))}
      </ScrollView>
      <AccessDetailSheet
        type={sel === null ? null : ACCESS_TYPES[sel]}
        holder={{ name: 'Awa Sarr', event: 'Gala privé · Sam. 21 juin' }}
        onClose={() => setSel(null)}
        onPrev={() => setSel(i => (i === null ? i : (i - 1 + n) % n))}
        onNext={() => setSel(i => (i === null ? i : (i + 1) % n))}
        onAssign={() => { /* brancher le flux d'attribution existant */ }}
      />
    </>
  );
}
