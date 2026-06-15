import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { CreateStepHeader } from '@/components/create/CreateStepHeader';
import { CreateUniversePicker } from '@/components/create/CreateUniversePicker';
import { EventOsScreen } from '@/components/Screen';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { createStepRoute, nextCreateStep } from '@/lib/create-steps';
import { colors, fonts, spacing } from '@/constants/theme';

export default function CreateUniverseScreen() {
  const router = useRouter();
  const { draft, updateDraft, expressMode, setExpressMode } = useExperienceCreate();

  return (
    <EventOsScreen>
      <CreateStepHeader
        stepKey="universe"
        title="Choisissez votre univers"
        subtitle="INVITER ou VENDRE — puis la sous-catégorie de votre événement."
        showPreview={false}
      />

      <PressableClean style={styles.modeToggle} onPress={() => setExpressMode(!expressMode)}>
        <Text style={styles.modeToggleTxt}>
          {expressMode ? 'Passer en mode complet (9 étapes)' : 'Revenir au mode Express (6 étapes)'}
        </Text>
      </PressableClean>

      <CreateUniversePicker
        value={draft.universe}
        onChange={(universe) => updateDraft({ universe })}
      />

      <CtaButton
        label="Continuer"
        onPress={() => {
          const next = nextCreateStep('universe', expressMode);
          router.push(next ?? createStepRoute('category'));
        }}
        disabled={!draft.universe}
        style={{ marginTop: spacing.lg }}
      />
    </EventOsScreen>
  );
}

const styles = StyleSheet.create({
  modeToggle: { marginBottom: spacing.md },
  modeToggleTxt: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    textDecorationLine: 'underline',
  },
});
