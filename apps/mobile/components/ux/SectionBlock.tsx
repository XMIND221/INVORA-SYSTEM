import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { spacing } from '@/constants/theme';

/**
 * Bloc de section Accueil : header (eyebrow + titre optionnel via subtitle)
 * + contenu. `title` = eyebrow ; `subtitle` = titre serif si fourni.
 */
export function SectionBlock({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View style={styles.wrap}>
      <SectionHeader
        eyebrow={title}
        title={subtitle}
        action={action}
        style={styles.header}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  header: { marginBottom: spacing.sm },
});
