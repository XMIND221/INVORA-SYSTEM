import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { CreatePlusButton } from '@/components/ux/CreatePlusButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { colors, fonts,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  firstName: string;
  subtitle: string;
};

const WEEKDAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function liveDateLabel(date: Date): string {
  const weekday = WEEKDAYS[date.getDay()] ?? '';
  const month = MONTHS[date.getMonth()] ?? '';
  const time = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  return `${weekday} ${date.getDate()} ${month} · ${time}`;
}

export function AccueilHeader({ firstName, subtitle }: Props) {
  useTheme();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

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
      preTitle={
        <View style={styles.dateRow}>
          <View style={styles.liveDot} />
          <Text style={styles.dateText}>{liveDateLabel(now)}</Text>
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
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.success,
  },
  dateText: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
}));
