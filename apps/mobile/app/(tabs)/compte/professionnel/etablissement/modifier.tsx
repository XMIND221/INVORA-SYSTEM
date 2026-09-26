import { View } from 'react-native';
import { VenueShowcaseEditWorkspace } from '@/components/professional/VenueShowcaseEditWorkspace';
import { colors, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/** Édition WYSIWYG établissement — chrome Braise. */
export default function ProfessionnelEtablissementModifierScreen() {
  useTheme();
  return (
    <View style={styles.root}>
      <VenueShowcaseEditWorkspace />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, backgroundColor: colors.bgBase },
}));
