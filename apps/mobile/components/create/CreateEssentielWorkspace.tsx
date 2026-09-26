import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInput as TextInputType,
} from 'react-native';
import { CreateEssentielDateTimeFields } from '@/components/create/CreateEssentielDateTimeFields';
import { PressableClean } from '@/components/PressableClean';
import { categoryIdentityConfig } from '@/lib/create-category-identity';
import {
  defaultEventDateIso,
  defaultEventTime,
  essentielSmartDefaults,
  suggestEventTitle,
} from '@/lib/create-essentiel-smart';
import { CURATED_VENUES } from '@/lib/location-venues';
import { motherSubtitlePlaceholder } from '@/lib/mother-cards/copy-templates';
import { officialMotherCardByLabel } from '@/lib/mother-cards';
import { useAuth } from '@/contexts/AuthContext';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const LOCATION_SUGGESTIONS = CURATED_VENUES.filter((v) => v.countryCode === 'SN').slice(0, 4);

type Props = {
  draft: ExperienceCreateDraft;
  onChange: (patch: Partial<ExperienceCreateDraft>) => void;
  onFieldFocus?: (fieldKey: string) => void;
};

function SmartField({
  label,
  hint,
  value,
  placeholder,
  onChangeText,
  onFocus,
  inputRef,
  returnKeyType = 'next',
  onSubmitEditing,
}: {
  label: string;
  hint?: string;
  value: string;
  placeholder: string;
  onChangeText: (v: string) => void;
  onFocus?: () => void;
  inputRef?: React.RefObject<TextInputType | null>;
  returnKeyType?: 'next' | 'done' | 'default';
  onSubmitEditing?: () => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
      <TextInput
        ref={inputRef}
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        onFocus={onFocus}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        blurOnSubmit={returnKeyType === 'done'}
      />
    </View>
  );
}

export function CreateEssentielWorkspace({ draft, onChange, onFieldFocus }: Props) {
  useTheme();
  const { profile, user } = useAuth();
  const identity = categoryIdentityConfig(draft.categorySlug);

  const [titleTouched, setTitleTouched] = useState(Boolean(draft.title?.trim()));
  const [celebrantName1, setCelebrantName1] = useState(draft.celebrantName1 || '');
  const [celebrantName2, setCelebrantName2] = useState(draft.celebrantName2 || '');
  const [organizer, setOrganizer] = useState(draft.organizer || '');
  const [title, setTitle] = useState(draft.title || '');
  const [subtitle, setSubtitle] = useState(draft.subtitle || '');
  const [dressCode, setDressCode] = useState(draft.dressCode || '');
  const [guestNotes, setGuestNotes] = useState(draft.guestNotes || '');
  const [date, setDate] = useState(draft.date?.trim() || defaultEventDateIso());
  const [time, setTime] = useState(draft.time?.trim() || defaultEventTime());
  const [location, setLocation] = useState(draft.location || '');

  const packMeta = useMemo(
    () => (draft.categoryLabel ? officialMotherCardByLabel(draft.categoryLabel) : undefined),
    [draft.categoryLabel],
  );
  const subtitlePlaceholder = motherSubtitlePlaceholder(packMeta);
  const titleRef = useRef<TextInputType>(null);
  const locationRef = useRef<TextInputType>(null);
  const name2Ref = useRef<TextInputType>(null);

  useEffect(() => {
    const patch = essentielSmartDefaults(draft);
    if (Object.keys(patch).length === 0) return;
    if (patch.date) setDate(patch.date);
    if (patch.time) setTime(patch.time);
    if (patch.title && !titleTouched) setTitle(patch.title);
    onChange(patch);
  }, []);

  useEffect(() => {
    if (organizer.trim()) return;
    const fromProfile =
      profile?.full_name?.trim() ||
      (user?.user_metadata?.full_name as string | undefined)?.trim() ||
      '';
    if (fromProfile) {
      setOrganizer(fromProfile);
      onChange({ organizer: fromProfile });
    }
  }, [profile?.full_name, user?.user_metadata, organizer, onChange]);

  const liveDraft = useMemo(
    (): ExperienceCreateDraft => ({
      ...draft,
      celebrantName1,
      celebrantName2,
      organizer,
      title,
      subtitle,
      dressCode,
      guestNotes,
      date,
      time,
      location,
      locationAddress: location,
    }),
    [
      draft,
      celebrantName1,
      celebrantName2,
      organizer,
      title,
      subtitle,
      dressCode,
      guestNotes,
      date,
      time,
      location,
    ],
  );

  useEffect(() => {
    if (titleTouched) return;
    const suggested = suggestEventTitle(liveDraft);
    if (suggested && suggested !== title) {
      setTitle(suggested);
      onChange({
        ...liveDraft,
        title: suggested,
        locationAddress: location,
      });
    }
  }, [celebrantName1, celebrantName2, organizer, draft.categoryLabel, draft.categorySlug, titleTouched, liveDraft, title, onChange, location]);

  function syncDraft(patch: Partial<ExperienceCreateDraft>) {
    onChange({
      celebrantName1,
      celebrantName2,
      organizer,
      title,
      subtitle,
      dressCode,
      guestNotes,
      date,
      time,
      location,
      locationAddress: location,
      ...patch,
    });
  }

  function focusField(key: string, ref?: React.RefObject<TextInputType | null>) {
    onFieldFocus?.(key);
    ref?.current?.focus();
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.stepTitle}>Votre événement</Text>
      <Text style={styles.stepSub}>
        {draft.categoryLabel
          ? `${draft.categoryLabel} — complétez l'essentiel, le titre se propose automatiquement.`
          : 'Complétez l\'essentiel — titre, date et lieu.'}
      </Text>

      {identity.fields.length > 0 ? (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>{identity.sectionLabel}</Text>
          {identity.fields.map((field, index) => {
            const isOrg = field.key === 'organizer';
            const isName2 = field.key === 'celebrantName2';
            const value = isOrg ? organizer : isName2 ? celebrantName2 : celebrantName1;
            const setValue = (v: string) => {
              if (isOrg) {
                setOrganizer(v);
                syncDraft({ organizer: v });
              } else if (isName2) {
                setCelebrantName2(v);
                syncDraft({ celebrantName2: v });
              } else {
                setCelebrantName1(v);
                syncDraft({ celebrantName1: v });
              }
            };
            return (
              <SmartField
                key={field.key}
                label={field.label}
                value={value}
                placeholder={field.placeholder}
                onChangeText={setValue}
                inputRef={isName2 ? name2Ref : undefined}
                onFocus={() => onFieldFocus?.(field.key)}
                returnKeyType={index < identity.fields.length - 1 ? 'next' : 'next'}
                onSubmitEditing={() => focusField('title', titleRef)}
              />
            );
          })}
        </View>
      ) : null}

      <View style={styles.block}>
        <SmartField
          label={identity.titleLabel}
          hint={titleTouched ? undefined : 'Proposé automatiquement — modifiable'}
          value={title}
          placeholder={identity.titlePlaceholder}
          onChangeText={(v) => {
            setTitleTouched(true);
            setTitle(v);
            syncDraft({ title: v });
          }}
          inputRef={titleRef}
          onFocus={() => onFieldFocus?.('title')}
          returnKeyType="next"
          onSubmitEditing={() => {
            Keyboard.dismiss();
          }}
        />

        <SmartField
          label="Sous-titre Mother Card"
          hint="Phrase d’ambiance sur la carte — propre à votre événement"
          value={subtitle}
          placeholder={subtitlePlaceholder}
          onChangeText={(v) => {
            setSubtitle(v);
            syncDraft({ subtitle: v });
          }}
          onFocus={() => onFieldFocus?.('subtitle')}
          returnKeyType="next"
        />

        <CreateEssentielDateTimeFields
          date={date}
          time={time}
          onChangeDate={(v) => {
            setDate(v);
            syncDraft({ date: v });
          }}
          onChangeTime={(v) => {
            setTime(v);
            syncDraft({ time: v });
          }}
        />

        <SmartField
          label="Lieu (recommandé)"
          value={location}
          placeholder="Dakar — salle, quartier ou adresse"
          onChangeText={(v) => {
            setLocation(v);
            syncDraft({ location: v, locationAddress: v });
          }}
          inputRef={locationRef}
          onFocus={() => onFieldFocus?.('location')}
          returnKeyType="next"
          onSubmitEditing={() => Keyboard.dismiss()}
        />
        <Text style={styles.stepSub}>Recommandé : salle ou quartier à Dakar, pour que les invités trouvent.</Text>

        <View style={styles.locationChips}>
          {LOCATION_SUGGESTIONS.map((venue) => (
            <PressableClean
              key={venue.id}
              style={[styles.locationChip, location === venue.address && styles.locationChipActive]}
              onPress={() => {
                setLocation(venue.address);
                syncDraft({ location: venue.address, locationAddress: venue.address });
              }}
              pressedOpacity={0.9}
            >
              <Text
                style={[
                  styles.locationChipTxt,
                  location === venue.address && styles.locationChipTxtActive,
                ]}
                numberOfLines={1}
              >
                {venue.label}
              </Text>
            </PressableClean>
          ))}
        </View>

        <SmartField
          label="Dress code"
          hint="Affiché sur les pages du pass (pas sur la Mother Card)"
          value={dressCode}
          placeholder="Ex. Tenue élégante · Couleurs claires"
          onChangeText={(v) => {
            setDressCode(v);
            syncDraft({ dressCode: v });
          }}
          onFocus={() => onFieldFocus?.('dressCode')}
          returnKeyType="next"
        />

        <SmartField
          label="Notes invités"
          hint="Réception, infos pratiques — pages du pass"
          value={guestNotes}
          placeholder="Ex. Cocktail à 19h · Parking disponible"
          onChangeText={(v) => {
            setGuestNotes(v);
            syncDraft({ guestNotes: v });
          }}
          onFocus={() => onFieldFocus?.('guestNotes')}
          returnKeyType="done"
          onSubmitEditing={() => Keyboard.dismiss()}
        />
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md, paddingBottom: spacing.lg },
  stepTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.35,
    color: colors.textPrimary,
  },
  stepSub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    marginTop: -spacing.xs,
  },
  block: { gap: spacing.sm },
  blockTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.accentText,
    marginBottom: 2,
  },
  field: { gap: 4 },
  fieldLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.4,
    color: colors.textSecondary,
  },
  fieldHint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.accentText,
    opacity: 0.9,
  },
  input: {
    minHeight: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textPrimary,
  },
  locationChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  locationChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceInteractive,
    maxWidth: '48%',
  },
  locationChipActive: {
    borderColor: `${colors.accent}88`,
    backgroundColor: colors.accentSubtle,
  },
  locationChipTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.textSecondary,
  },
  locationChipTxtActive: { color: colors.accentText },
}));
