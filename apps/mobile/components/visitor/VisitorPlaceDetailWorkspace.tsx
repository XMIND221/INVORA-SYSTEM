import { Redirect, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Ancien catalogue fictif VISITOR_DISCOVER_PLACES — redirige vers Explorer réel.
 * Les établissements publiés sont listés via list_published_venues.
 */
export function VisitorPlaceDetailWorkspace() {
  useTheme();
  const { placeId } = useLocalSearchParams<{ placeId: string }>();
  void placeId;

  return (
    <View style={styles.wrap}>
      <ActivityIndicator color={colors.foreground} />
      <Redirect href="/(tabs)/explorer" />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
}));
