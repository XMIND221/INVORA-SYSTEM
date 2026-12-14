import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Image,
  Keyboard,
  LayoutAnimation,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { createVariantCoverForLabel } from '@/lib/create-variant-covers';
import { CreateEssentielDateTimeFields } from '@/components/create/CreateEssentielDateTimeFields';
import { PressableClean } from '@/components/PressableClean';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import { categoryIdentityConfig } from '@/lib/create-category-identity';
import {
  formatEssentielDateLabel,
  formatEssentielTimeLabel,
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

function parseGuestNotes(value: string | undefined): string[] {
  const lines = (value ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.length ? lines : [''];
}

function joinGuestNotes(lines: string[]): string {
  return lines.map((line) => line.trim()).filter(Boolean).join('\n');
}

if (Platform.OS === 'android') UIManager.setLayoutAnimationEnabledExperimental?.(true);

/** Bloc-question : pastille numérotée (coche une fois rempli), question, puis les champs. */
function QuestionCard({
  index,
  question,
  helper,
  done,
  optional,
  children,
}: {
  index: number;
  question: string;
  helper?: string;
  done: boolean;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <View style={[styles.card, done && styles.cardDone]}>
      <View style={styles.cardHead}>
        <View style={[styles.badge, done && styles.badgeDone]}>
          {done ? (
            <InvoraIon name="checkmark" size={14} color={colors.textOnAccent} />
          ) : (
            <Text style={styles.badgeTxt}>{index}</Text>
          )}
        </View>
        <View style={styles.cardHeadCopy}>
          <Text style={styles.question}>{question}</Text>
          {helper ? <Text style={styles.helper}>{helper}</Text> : null}
        </View>
        {optional ? <Text style={styles.optional}>Facultatif</Text> : null}
      </View>
      <View style={styles.cardBody}>{children}</View>
    </View>
  );
}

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
  inputRef?: React.RefObject<React.ComponentRef<typeof TextInput> | null>;
  returnKeyType?: 'next' | 'done' | 'default';
  onSubmitEditing?: () => void;
}) {
  return (
    <View style={styles.field}>
      <InvoraFieldLabel>{label}</InvoraFieldLabel>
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
  const [notes, setNotes] = useState<string[]>(() => parseGuestNotes(draft.guestNotes));
  const [date, setDate] = useState(draft.date?.trim() || defaultEventDateIso());
  const [time, setTime] = useState(draft.time?.trim() || defaultEventTime());
  const [location, setLocation] = useState(draft.location || '');

  const packMeta = useMemo(
    () => (draft.categoryLabel ? officialMotherCardByLabel(draft.categoryLabel) : undefined),
    [draft.categoryLabel],
  );
  const subtitlePlaceholder = motherSubtitlePlaceholder(packMeta);
  const titleRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const locationRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const name2Ref = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (!draft.dressCode?.trim()) return;
    onChange({ dressCode: '' });
  }, [draft.dressCode, onChange]);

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
      dressCode: '',
      guestNotes: joinGuestNotes(notes),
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
      notes,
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
      dressCode: '',
      guestNotes: joinGuestNotes(notes),
      date,
      time,
      location,
      locationAddress: location,
      ...patch,
    });
  }

  function commitNotes(next: string[]) {
    const lines = next.length ? next : [''];
    setNotes(lines);
    syncDraft({ guestNotes: joinGuestNotes(lines), dressCode: '' });
  }

  function focusField(key: string, ref?: React.RefObject<React.ComponentRef<typeof TextInput> | null>) {
    onFieldFocus?.(key);
    ref?.current?.focus();
  }

  const typeCover = useMemo(() => createVariantCoverForLabel(draft.categoryLabel), [draft.categoryLabel]);
  const [moreOpen, setMoreOpen] = useState(Boolean(subtitle.trim() || joinGuestNotes(notes)));

  const peopleDone =
    identity.fields.length === 0 ||
    identity.fields.every((f) =>
      (f.key === 'organizer' ? organizer : f.key === 'celebrantName2' ? celebrantName2 : celebrantName1).trim(),
    );
  const titleDone = Boolean(title.trim());
  const whenDone = Boolean(date.trim());
  const whereDone = Boolean(location.trim());
  const essentials = [peopleDone, titleDone, whenDone, whereDone];
  const doneCount = essentials.filter(Boolean).length;

  let n = 0;
  const next = () => ++n;

  return (
    <View style={styles.wrap}>
      <View style={styles.headCopy}>
        <Text style={styles.stepTitle}>Votre événement</Text>
        <Text style={styles.helper}>Répondez à quelques questions, l'aperçu se remplit au fur et à mesure.</Text>
      </View>
      {/* Aperçu vivant : la couverture du type choisi, avec ce que l'on tape */}
      <View style={styles.hero}>
        {typeCover ? <Image source={typeCover} style={styles.heroBg} resizeMode="cover" blurRadius={24} /> : null}
        <LinearGradient
          colors={['rgba(16,11,24,0.78)', 'rgba(16,11,24,0.94)']}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.heroCover}>
          {typeCover ? <Image source={typeCover} style={styles.heroCoverImg} resizeMode="cover" /> : null}
        </View>
        <View style={styles.heroCopy}>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveTxt}>Aperçu en direct</Text>
          </View>
          <Text style={[styles.heroTitle, !titleDone && styles.heroPlaceholder]} numberOfLines={3}>
            {title.trim() || identity.titlePlaceholder}
          </Text>
          <View style={styles.heroMetaRow}>
            <InvoraIon name="calendar-outline" size={12} color="rgba(255,255,255,0.8)" />
            <Text style={styles.heroMeta} numberOfLines={1}>
              {formatEssentielDateLabel(date)}
            </Text>
          </View>
          <View style={styles.heroMetaRow}>
            <InvoraIon name="time-outline" size={12} color="rgba(255,255,255,0.8)" />
            <Text style={styles.heroMeta} numberOfLines={1}>{formatEssentielTimeLabel(time)}</Text>
          </View>
          <View style={styles.heroMetaRow}>
            <InvoraIon name="location-outline" size={12} color="rgba(255,255,255,0.8)" />
            <Text style={[styles.heroMeta, !whereDone && styles.heroPlaceholder]} numberOfLines={1}>
              {location.trim() || 'Lieu à préciser'}
            </Text>
          </View>
        </View>
      </View>

      {/* Avancement : ce qui reste à remplir, en un coup d'œil */}
      <View style={styles.progressRow}>
        <View style={styles.progressTrack}>
          {essentials.map((ok, i) => (
            <View key={i} style={[styles.progressSeg, ok && styles.progressSegOn]} />
          ))}
        </View>
        <Text style={styles.progressTxt}>
          {doneCount === essentials.length ? 'Tout est prêt' : `${doneCount} / ${essentials.length} essentiels`}
        </Text>
      </View>

      {identity.fields.length > 0 ? (
        <QuestionCard index={next()} question={identity.fields.some((f) => f.key !== 'organizer') ? "Qui est à l'honneur ?" : 'Qui organise ?'} helper={`${identity.sectionLabel} · ces noms apparaissent sur l'affiche.`} done={peopleDone}>
          {identity.fields.map((field) => {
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
                returnKeyType="next"
                onSubmitEditing={() => focusField('title', titleRef)}
              />
            );
          })}
        </QuestionCard>
      ) : null}

      <QuestionCard
        index={next()}
        question="Quel nom pour l'événement ?"
        helper={titleTouched ? undefined : 'On vous le propose déjà, modifiez-le si besoin.'}
        done={titleDone}
      >
        <SmartField
          label={identity.titleLabel}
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
          onSubmitEditing={() => focusField('location', locationRef)}
        />
      </QuestionCard>

      <QuestionCard index={next()} question="Quand ?" helper="Touchez la date ou l'heure pour la changer." done={whenDone}>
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
      </QuestionCard>

      <QuestionCard index={next()} question="Où ?" helper="Pour que vos invités trouvent facilement." done={whereDone}>
        <SmartField
          label="Lieu"
          value={location}
          placeholder="Salle, quartier ou adresse"
          onChangeText={(v) => {
            setLocation(v);
            syncDraft({ location: v, locationAddress: v });
          }}
          inputRef={locationRef}
          onFocus={() => onFieldFocus?.('location')}
          returnKeyType="done"
          onSubmitEditing={() => Keyboard.dismiss()}
        />
        <Text style={styles.chipsLabel}>Suggestions</Text>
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
              <InvoraIon
                name="location-outline"
                size={12}
                color={location === venue.address ? colors.accentText : colors.textSecondary}
              />
              <Text
                style={[styles.locationChipTxt, location === venue.address && styles.locationChipTxtActive]}
                numberOfLines={1}
              >
                {venue.label}
              </Text>
            </PressableClean>
          ))}
        </View>
      </QuestionCard>

      {/* Détails facultatifs, repliés pour ne pas encombrer */}
      <PressableClean
        style={styles.moreToggle}
        onPress={() => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setMoreOpen((v) => !v);
        }}
        pressedOpacity={0.9}
        accessibilityRole="button"
        accessibilityState={{ expanded: moreOpen }}
      >
        <View style={styles.moreIcon}>
          <InvoraIon name={moreOpen ? 'remove' : 'add'} size={16} color={colors.accentText} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.moreTitle}>Ajouter des détails</Text>
          <Text style={styles.helper}>Phrase d'ambiance, infos pratiques pour l'invité</Text>
        </View>
        <Text style={styles.optional}>Facultatif</Text>
      </PressableClean>

      {moreOpen ? (
        <View style={styles.card}>
          <SmartField
            label="Phrase d'ambiance"
            hint="Une courte phrase affichée sous le titre."
            value={subtitle}
            placeholder={subtitlePlaceholder}
            onChangeText={(v) => {
              setSubtitle(v);
              syncDraft({ subtitle: v });
            }}
            onFocus={() => onFieldFocus?.('subtitle')}
            returnKeyType="next"
          />
          <View style={styles.field}>
            <InvoraFieldLabel>Infos pour l'invité</InvoraFieldLabel>
            {notes.map((note, index) => (
              <View key={`note-${index}`} style={styles.noteRow}>
                <TextInput
                  style={[styles.input, styles.noteInput]}
                  value={note}
                  onChangeText={(value) => {
                    const nextNotes = notes.slice();
                    nextNotes[index] = value;
                    commitNotes(nextNotes);
                  }}
                  placeholder={index === 0 ? 'Ex. Cocktail à 19h' : 'Autre info'}
                  placeholderTextColor={colors.mutedForeground}
                  onFocus={() => onFieldFocus?.('guestNotes')}
                  returnKeyType="done"
                  onSubmitEditing={() => Keyboard.dismiss()}
                />
                {notes.length > 1 ? (
                  <PressableClean
                    onPress={() => commitNotes(notes.filter((_, i) => i !== index))}
                    pressedOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel={`Retirer l'info ${index + 1}`}
                    style={styles.noteRemove}
                  >
                    <InvoraIon name="close" size={16} color={colors.textSecondary} />
                  </PressableClean>
                ) : null}
              </View>
            ))}
            <PressableClean
              onPress={() => commitNotes([...notes, ''])}
              pressedOpacity={0.85}
              accessibilityRole="button"
              style={styles.noteAdd}
            >
              <Text style={styles.noteAddTxt}>+ Ajouter une info</Text>
            </PressableClean>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md, paddingBottom: spacing.lg },
  headCopy: { gap: 4 },
  stepTitle: { fontFamily: fonts.displaySemiBold, fontSize: 24, lineHeight: 28, letterSpacing: -0.35, color: colors.textPrimary },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: 12,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#1C1528',
  },
  heroBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  heroCover: {
    width: 124,
    height: 124,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    backgroundColor: '#2B2242',
  },
  heroCoverImg: { width: 124, height: 124 },
  heroCopy: { flex: 1, minWidth: 0, gap: 5 },
  livePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(185,166,247,0.16)',
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#B9A6F7' },
  liveTxt: { fontFamily: fonts.sansSemiBold, fontSize: 10, color: '#D6CCFF' },
  heroTitle: { fontFamily: fonts.displaySemiBold, fontSize: 18, lineHeight: 22, letterSpacing: -0.3, color: '#FFFFFF' },
  heroPlaceholder: { opacity: 0.5 },
  heroMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  heroMeta: { flexShrink: 1, fontFamily: fonts.sansMedium, fontSize: 12, color: 'rgba(255,255,255,0.88)' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  progressTrack: { flex: 1, flexDirection: 'row', gap: 4 },
  progressSeg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  progressSegOn: { backgroundColor: colors.accent },
  progressTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textSecondary },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardDone: { borderColor: `${colors.accent}55` },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cardHeadCopy: { flex: 1, minWidth: 0, gap: 2 },
  cardBody: { gap: spacing.sm },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceInteractive,
  },
  badgeDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  badgeTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textSecondary },
  question: { fontFamily: fonts.displaySemiBold, fontSize: 17, lineHeight: 22, color: colors.textPrimary },
  helper: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 16, color: colors.textSecondary },
  optional: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.textMuted },
  field: { gap: 6, alignSelf: 'stretch' },
  fieldHint: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 16, color: colors.textSecondary },
  input: {
    minHeight: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textPrimary,
  },
  chipsLabel: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.textMuted, marginTop: 2 },
  locationChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceInteractive,
    maxWidth: '48%',
  },
  locationChipActive: { borderColor: `${colors.accent}88`, backgroundColor: colors.accentSubtle },
  locationChipTxt: { flexShrink: 1, fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },
  locationChipTxtActive: { color: colors.accentText },
  moreToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 18,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  moreIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  moreTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  noteInput: { flex: 1 },
  noteRemove: { padding: 8 },
  noteAdd: { alignSelf: 'flex-start', paddingVertical: 6 },
  noteAddTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentText },
}));
