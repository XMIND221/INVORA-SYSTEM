import { StyleSheet, Text, View } from 'react-native';
import type { LegalDocument } from '@/lib/legal-copy';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function LegalDocumentWorkspace({ document }: { document: LegalDocument }) {
  useTheme();
  return (
    <View style={styles.body}>
      <Text style={styles.updated}>Mise à jour · {document.updated}</Text>
      <Text style={styles.intro}>{document.intro}</Text>
      {document.sections.map((section) => (
        <View key={section.heading} style={styles.block}>
          <Text style={styles.heading}>{section.heading}</Text>
          <Text style={styles.paragraph}>{section.body}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl * 2,
    gap: spacing.md,
  },
  updated: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  intro: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  block: { gap: 6 },
  heading: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  paragraph: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
  },
}));
