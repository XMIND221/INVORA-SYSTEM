import { StyleSheet, View, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  INVORA_ICON_REGISTRY,
  ionNameForIcon,
  type InvoraIconName,
} from '@/lib/invora-icon-registry';

type Props = {
  name: InvoraIconName;
  size?: number;
  color?: string;
  variant?: 'duotone' | 'filled';
  style?: ViewStyle;
};

/** Point d'entrée unique icônes INVORA — SVG custom ou Ionicons filled. */
export function InvoraIcon({ name, size = 22, color = '#FAFAFA', variant = 'duotone', style }: Props) {
  const def = INVORA_ICON_REGISTRY[name];
  const Glyph = def?.glyph;
  const ionName = ionNameForIcon(name, variant === 'filled' ? 'filled' : 'duotone') as keyof typeof Ionicons.glyphMap;

  if (Glyph && variant === 'duotone') {
    return (
      <View style={[styles.wrap, style]}>
        <Glyph color={color} width={size} height={size} />
      </View>
    );
  }

  return (
    <View style={[styles.wrap, style]}>
      <Ionicons name={ionName} size={size} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
