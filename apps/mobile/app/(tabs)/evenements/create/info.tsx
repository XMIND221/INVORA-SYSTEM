import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { CreateStepHeader } from '@/components/create/CreateStepHeader';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { Screen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { createStepRoute } from '@/lib/create-steps';
import { validateInfoStep } from '@/lib/experience-validation';
import { applyExpressFinalizeDefaults } from '@/lib/smart-create-engine';
import { colors, fonts, radius, spacing } from '@/constants/theme';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

export default function CreateInfoScreen() {
  const router = useRouter();
  const { draft, updateDraft, expressMode } = useExperienceCreate();
  const [touched, setTouched] = useState(false);
  const errors = useMemo(() => validateInfoStep(draft), [draft]);

  function continueFlow() {
    setTouched(true);
    if (errors.length > 0) return;
    if (expressMode) {
      updateDraft(applyExpressFinalizeDefaults(draft));
      router.push(createStepRoute('publish'));
      return;
    }
    router.push(createStepRoute('location'));
  }

  return (
    <Screen scroll keyboard>
      <CreateStepHeader
        stepKey="info"
        title="Votre événement"
        subtitle={expressMode ? 'INVORA complète le reste automatiquement.' : draft.categoryLabel}
      />
      <FadeInView>
        <Field label="Titre">
          <TextInput
            style={styles.input}
            value={draft.title}
            onChangeText={(title) => updateDraft({ title })}
          />
        </Field>

        <Field label="Sous-titre">
          <TextInput
            style={styles.input}
            value={draft.subtitle}
            onChangeText={(subtitle) => updateDraft({ subtitle })}
          />
        </Field>

        <Field label="Organisateur">
          <TextInput
            style={styles.input}
            value={draft.organizer}
            onChangeText={(organizer) => updateDraft({ organizer })}
          />
        </Field>

        <Field label="Description">
          <TextInput
            style={[styles.input, styles.multiline]}
            value={draft.description}
            onChangeText={(description) => updateDraft({ description })}
            multiline
          />
        </Field>

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Date (AAAA-MM-JJ)</Text>
            <TextInput
              style={styles.input}
              value={draft.date}
              onChangeText={(date) => updateDraft({ date })}
            />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Heure (HH:MM)</Text>
            <TextInput
              style={styles.input}
              value={draft.time}
              onChangeText={(time) => updateDraft({ time })}
            />
          </View>
        </View>

        {touched && errors.length > 0 ? (
          <Text style={styles.error}>{errors.join(' · ')}</Text>
        ) : null}

        <CtaButton
          label={expressMode ? 'Voir ma Mother Card' : 'Choisir le lieu'}
          onPress={continueFlow}
          style={{ marginTop: spacing.md }}
        />
      </FadeInView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: spacing.md },
  label: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.foreground,
    fontFamily: fonts.sans,
  },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  half: { flex: 1 },
  error: {
    color: colors.danger,
    fontFamily: fonts.sans,
    fontSize: 13,
    marginTop: spacing.sm,
  },
});
