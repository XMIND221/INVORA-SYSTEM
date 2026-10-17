import { Link } from 'expo-router';
import { Pressable, View } from 'react-native';
import { CreatePlusButton } from '@/components/ux/CreatePlusButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { colors,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  firstName: string;
  subtitle: string;
};

export function AccueilHeader({ firstName, subtitle }: Props) {
  useTheme();

  return (
    <InvoraPageHeader
      size="page"
      title={`Bonjour, ${firstName}`}
      subtitle={subtitle}
      subtitleNumberOfLines={1}
      monoEyebrow
      eyebrow={undefined}
      brandActions={
        <View style={styles.iconRow}>
          <Link href="/(tabs)/compte/notifications" asChild>
            <Pressable accessibilityLabel="Notifications">
              <View style={styles.iconBtn}>
                <InvoraIcon name="notifications" size={16} color={colors.foreground} />
              </View>
            </Pressable>
          </Link>
          <Link href="/(tabs)/compte" asChild>
            <Pressable accessibilityLabel="Mon compte">
              <View style={styles.iconBtn}>
                <InvoraIcon name="person" size={16} color={colors.foreground} />
              </View>
            </Pressable>
          </Link>
          <CreatePlusButton tourId="header-create" />
        </View>
      }
    />
  );
}

const styles = createThemedStyles(() => ({
  iconRow: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
}));
