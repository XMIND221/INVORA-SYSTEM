import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GuestClaimFlow } from '@/components/public/GuestClaimFlow';
import { colors, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventRef: string;
  initialSecret?: string | null;
};

function pickParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

/** Page publique de récupération d'invitation — /i/:slug ou /public/claim */
export function InviteClaimScreen({ eventRef, initialSecret }: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ code?: string | string[] }>();
  const fromUrl = pickParam(params.code).trim().replace(/[^A-Za-z0-9]/g, '');
  const secret = (initialSecret ?? fromUrl).trim() || null;

  return (
    <View style={[styles.shell, { paddingTop: insets.top + spacing.md }]}>
      <GuestClaimFlow eventRef={eventRef} initialSecret={secret} />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    flex: 1,
    backgroundColor: colors.background,
  },
}));
