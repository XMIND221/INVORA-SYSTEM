import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { VITRINE, vitrineFonts } from '@/lib/venue-vitrine-theme';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type HeaderProps = {
  label: string;
  right?: string;
  onRightPress?: () => void;
};

type SectionProps = HeaderProps & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  bodyStyle?: StyleProp<ViewStyle>;
};

function SectionHeader({ label, right, onRightPress }: HeaderProps) {
  return (
    <View style={styles.headerShell}>
      <LinearGradient
        colors={['rgba(140,117,195,0.14)', 'rgba(140,117,195,0.05)', 'rgba(15,13,12,0.02)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.headerRow}>
        <View style={styles.headerMain}>
          <View style={styles.headerMark} />
          <Text style={styles.headerTitle}>{label}</Text>
        </View>
        {right ? (
          onRightPress ? (
            <PressableClean onPress={onRightPress} pressedOpacity={0.85}>
              <Text style={styles.headerRight}>{right}</Text>
            </PressableClean>
          ) : (
            <Text style={styles.headerRight}>{right}</Text>
          )
        ) : null}
      </View>
    </View>
  );
}

/** Section vitrine établissement — titre en bloc + contenu encadré. */
export function VenueVitrineSection({
  label,
  right,
  onRightPress,
  children,
  style,
  bodyStyle,
}: SectionProps) {
  useTheme();
  return (
    <View style={[styles.section, style]}>
      <SectionHeader label={label} right={right} onRightPress={onRightPress} />
      <View style={[styles.body, bodyStyle]}>{children}</View>
    </View>
  );
}

/** En-tête seul — si le contenu nécessite un wrapper custom. */
export function VenueVitrineSectionHeader(props: HeaderProps) {
  useTheme();
  return <SectionHeader {...props} />;
}

const styles = createThemedStyles(() => ({
  section: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(140,117,195,0.22)',
    backgroundColor: VITRINE.surface,
    overflow: 'hidden',
  },
  headerShell: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(140,117,195,0.2)',
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  headerMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  headerMark: {
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: VITRINE.accent,
  },
  headerTitle: {
    flex: 1,
    fontFamily: vitrineFonts.uiBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: VITRINE.text,
  },
  headerRight: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 12,
    letterSpacing: 0.2,
    color: VITRINE.accentText,
  },
  body: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
}));
