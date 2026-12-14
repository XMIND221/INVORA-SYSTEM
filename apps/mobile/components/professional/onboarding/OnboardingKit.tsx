/**
 * Briques du parcours d'inscription établissement — champs compacts, puces,
 * volets repliables. Palette « luxe sombre » commune au parcours pro.
 */
import { useState, type ReactNode } from 'react';
import { Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon, type InvoraIonName } from '@/components/invora/IconSymbol';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import type { FieldHelp, GuideTip } from './venueGuide';
import { useTheme } from '@/hooks/useTheme';

/**
 * Palette de l'espace pro — branchée sur les jetons du thème actif
 * (organisateur = clair « organique », sans or). Les noms historiques sont
 * gardés pour ne pas tout renommer : « gold » = teinte d'accent, « goldBright »
 * = fond des boutons principaux, « onGold » = texte posé sur ces boutons.
 */
export const LUX = {
  get bg() { return colors.bgBase; },
  get surface() { return colors.surface; },
  get surfaceHi() { return colors.surfaceElevated; },
  get inputBg() { return colors.surfaceElevated; },
  get gold() { return colors.accentText; },
  get goldBright() { return colors.button; },
  get goldDeep() { return colors.accentPressed; },
  get onGold() { return colors.buttonText; },
  get ivory() { return colors.textPrimary; },
  get muted() { return colors.textMuted; },
  get faint() { return colors.textDisabled; },
  get border() { return colors.border; },
  get borderActive() { return colors.borderStrong; },
  get ok() { return colors.success; },
  get error() { return colors.error; },
};

type FieldProps = {
  label: string;
  icon?: InvoraIonName;
  /** Le champ a été validé (affiche une coche discrète). */
  valid?: boolean;
  /** Le champ est en erreur (contour rouge + message). */
  invalid?: boolean;
  hint?: string;
  optional?: boolean;
  trailing?: ReactNode;
  /** Aide contextuelle : affichée pendant la saisie ou via le « ? ». */
  help?: FieldHelp;
  inputRef?: React.RefObject<React.ComponentRef<typeof TextInput> | null>;
} & React.ComponentProps<typeof TextInput>;

/** Champ compact : icône, libellé au-dessus, coche quand c'est bon. */
export function LuxField({
  label,
  icon,
  valid,
  invalid,
  hint,
  optional,
  trailing,
  help,
  inputRef,
  multiline,
  style,
  onFocus,
  onBlur,
  ...props
}: FieldProps) {
  useTheme();
  const [focused, setFocused] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const showHelp = !!help && (helpOpen || focused) && !invalid;
  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.labelAside}>
          {optional ? <Text style={styles.optional}>facultatif</Text> : null}
          {help ? <HelpButton open={showHelp} onPress={() => setHelpOpen((v) => !v)} /> : null}
        </View>
      </View>
      <View
        style={[
          styles.inputShell,
          multiline && styles.inputShellMulti,
          focused && styles.inputShellFocus,
          invalid && styles.inputShellError,
        ]}
      >
        {icon ? (
          <View style={multiline ? styles.iconTop : undefined}>
            <InvoraIon name={icon} size={16} color={focused ? LUX.gold : LUX.gold} />
          </View>
        ) : null}
        <TextInput
          ref={inputRef}
          placeholderTextColor={colors.textDisabled}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...props}
          style={[styles.input, multiline && styles.inputMulti, style]}
        />
        {trailing}
        {!trailing && valid && !invalid ? (
          <InvoraIon name="checkmark-circle" size={16} color={LUX.ok} />
        ) : null}
      </View>
      {showHelp && help ? <HelpBubble help={help} /> : null}
      {hint ? <Text style={[styles.hint, invalid && styles.hintError]}>{hint}</Text> : null}
    </View>
  );
}

/** Petit « ? » qui ouvre l'aide d'un champ ou d'un bloc. */
export function HelpButton({ open, onPress }: { open: boolean; onPress: () => void }) {
  useTheme();
  return (
    <PressableClean
      onPress={onPress}
      pressedOpacity={0.7}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={open ? 'Masquer l’aide' : 'Pourquoi cette information ?'}
      style={[styles.helpBtn, open && styles.helpBtnOn]}
    >
      <Text style={[styles.helpBtnTxt, open && styles.helpBtnTxtOn]}>?</Text>
    </PressableClean>
  );
}

/** Bulle d'aide : pourquoi on demande + exemple concret. */
export function HelpBubble({ help }: { help: FieldHelp }) {
  useTheme();
  return (
    <View style={styles.bubble}>
      <InvoraIon name="bulb-outline" size={13} color={LUX.gold} />
      <View style={styles.bubbleCopy}>
        <Text style={styles.bubbleTxt}>{help.why}</Text>
        {help.example ? (
          <Text style={styles.bubbleEx}>
            <Text style={styles.bubbleExLabel}>Exemple : </Text>
            {help.example}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** Carte « Guide INVORA » : prochaine action utile + points à vérifier. */
export function GuideCard({
  next,
  warnings,
  onAction,
}: {
  next: GuideTip;
  warnings: GuideTip[];
  onAction: (id: string) => void;
}) {
  useTheme();
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? warnings : warnings.slice(0, 2);
  return (
    <View style={styles.guide}>
      <View style={styles.guideHead}>
        <View style={styles.guideIcon}>
          <InvoraIon name="sparkles" size={12} color={LUX.onGold} />
        </View>
        <Text style={styles.guideKicker}>GUIDE INVORA</Text>
      </View>
      <View style={styles.guideRow}>
        <Text style={styles.guideTxt}>{next.text}</Text>
        {next.action ? (
          <PressableClean
            onPress={() => onAction(next.id)}
            pressedOpacity={0.85}
            accessibilityRole="button"
            style={styles.guideAction}
          >
            <Text style={styles.guideActionTxt}>{next.action}</Text>
          </PressableClean>
        ) : null}
      </View>
      {visible.map((w) => (
        <View key={w.id} style={styles.warnRow}>
          <InvoraIon name="alert-circle-outline" size={13} color={colors.warning} />
          <Text style={styles.warnTxt}>{w.text}</Text>
          {w.action ? (
            <PressableClean
              onPress={() => onAction(w.id)}
              pressedOpacity={0.8}
              hitSlop={8}
              accessibilityRole="button"
            >
              <Text style={styles.warnAction}>{w.action}</Text>
            </PressableClean>
          ) : null}
        </View>
      ))}
      {warnings.length > 2 ? (
        <PressableClean onPress={() => setShowAll((v) => !v)} pressedOpacity={0.8} hitSlop={8}>
          <Text style={styles.warnMore}>
            {showAll ? 'Masquer' : `Voir les ${warnings.length} points à vérifier`}
          </Text>
        </PressableClean>
      ) : null}
    </View>
  );
}

/** Puce de choix (unique ou multiple). */
export function Chip({
  label,
  icon,
  active,
  onPress,
  compact,
}: {
  label: string;
  icon?: InvoraIonName;
  active?: boolean;
  onPress: () => void;
  compact?: boolean;
}) {
  useTheme();
  return (
    <PressableClean
      onPress={onPress}
      pressedOpacity={0.85}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={[styles.chip, compact && styles.chipCompact, active && styles.chipActive]}
    >
      {icon ? <InvoraIon name={icon} size={14} color={active ? LUX.onGold : LUX.gold} /> : null}
      <Text style={[styles.chipTxt, active && styles.chipTxtActive]} numberOfLines={1}>
        {label}
      </Text>
    </PressableClean>
  );
}

/** Bloc titré à l'intérieur d'une étape. */
export function Block({
  kicker,
  title,
  aside,
  help,
  children,
}: {
  kicker?: string;
  title?: string;
  aside?: ReactNode;
  help?: FieldHelp;
  children: ReactNode;
}) {
  useTheme();
  const [helpOpen, setHelpOpen] = useState(false);
  return (
    <View style={styles.block}>
      {kicker || title || aside || help ? (
        <View style={styles.blockHead}>
          <View style={styles.blockHeadCopy}>
            <View style={styles.blockKickerRow}>
              {kicker ? <Text style={styles.blockKicker}>{kicker}</Text> : null}
              {help ? <HelpButton open={helpOpen} onPress={() => setHelpOpen((v) => !v)} /> : null}
            </View>
            {title ? <Text style={styles.blockTitle}>{title}</Text> : null}
          </View>
          {aside}
        </View>
      ) : null}
      {helpOpen && help ? <HelpBubble help={help} /> : null}
      {children}
    </View>
  );
}

/** Volet repliable pour les informations facultatives. */
export function Disclosure({
  label,
  icon,
  summary,
  help,
  children,
  initiallyOpen = false,
}: {
  label: string;
  icon: InvoraIonName;
  summary?: string;
  help?: FieldHelp;
  children: ReactNode;
  initiallyOpen?: boolean;
}) {
  useTheme();
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <View style={[styles.disclosure, open && styles.disclosureOpen]}>
      <PressableClean
        onPress={() => setOpen((v) => !v)}
        style={styles.disclosureHead}
        pressedOpacity={0.85}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <View style={styles.disclosureIcon}>
          <InvoraIon name={icon} size={15} color={LUX.gold} />
        </View>
        <View style={styles.disclosureCopy}>
          <Text style={styles.disclosureLabel}>{label}</Text>
          {summary && !open ? (
            <Text style={styles.disclosureSummary} numberOfLines={1}>
              {summary}
            </Text>
          ) : null}
        </View>
        <InvoraIon name={open ? 'chevron-up' : 'chevron-down'} size={16} color={LUX.muted} />
      </PressableClean>
      {open ? (
        <View style={styles.disclosureBody}>
          {help ? <HelpBubble help={help} /> : null}
          {children}
        </View>
      ) : null}
    </View>
  );
}

/** Petit bouton « action intelligente » (GPS, reprendre mon compte…). */
export function SmartAction({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: InvoraIonName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  useTheme();
  return (
    <PressableClean
      onPress={onPress}
      disabled={disabled}
      pressedOpacity={0.85}
      accessibilityRole="button"
      style={[styles.smart, disabled && styles.smartDisabled]}
    >
      <InvoraIon name={icon} size={13} color={LUX.gold} />
      <Text style={styles.smartTxt}>{label}</Text>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  field: { gap: 6 },
  labelRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  label: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.textSecondary },
  optional: { fontFamily: fonts.sans, fontSize: 11, color: LUX.muted },
  labelAside: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  helpBtn: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  helpBtnOn: { backgroundColor: LUX.goldBright, borderColor: LUX.goldBright },
  helpBtnTxt: { fontFamily: fonts.sansBold, fontSize: 10.5, lineHeight: 13, color: LUX.gold },
  helpBtnTxtOn: { color: LUX.onGold },
  bubble: {
    flexDirection: 'row',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bubbleCopy: { flex: 1, gap: 3 },
  bubbleTxt: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textSecondary },
  bubbleEx: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: LUX.muted, fontStyle: 'italic' },
  bubbleExLabel: { fontFamily: fonts.sansSemiBold, fontStyle: 'normal', color: LUX.gold },
  guide: {
    gap: 9,
    padding: 13,
    borderRadius: 16,
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  guideHead: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  guideIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: LUX.goldBright,
  },
  guideKicker: { fontFamily: fonts.monoSemiBold, fontSize: 9.5, letterSpacing: 1.6, color: LUX.gold },
  guideRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  guideTxt: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 18, color: LUX.ivory },
  guideAction: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999, backgroundColor: LUX.goldBright },
  guideActionTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.onGold },
  warnRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  warnTxt: { flex: 1, fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textSecondary },
  warnAction: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.gold },
  warnMore: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.gold },

  inputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 13,
    borderRadius: 14,
    backgroundColor: LUX.inputBg,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  inputShellMulti: { alignItems: 'flex-start', paddingVertical: 12 },
  inputShellFocus: { borderColor: LUX.borderActive, backgroundColor: colors.surfaceElevated },
  inputShellError: { borderColor: colors.error },
  iconTop: { marginTop: 2 },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontFamily: fonts.sans,
    fontSize: 14.5,
    color: LUX.ivory,
  },
  inputMulti: { minHeight: 64, paddingVertical: 0, textAlignVertical: 'top' },
  hint: { fontFamily: fonts.sans, fontSize: 11.5, lineHeight: 16, color: LUX.muted },
  hintError: { color: colors.error },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: LUX.inputBg,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  chipCompact: { paddingHorizontal: 11, paddingVertical: 7 },
  chipActive: { backgroundColor: LUX.goldBright, borderColor: LUX.goldBright },
  chipTxt: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.textSecondary },
  chipTxtActive: { fontFamily: fonts.sansSemiBold, color: LUX.onGold },

  block: { gap: 12 },
  blockHead: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  blockHeadCopy: { flex: 1, gap: 2 },
  blockKickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  blockKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: LUX.gold },
  blockTitle: { fontFamily: fonts.displaySemiBold, fontSize: 17, lineHeight: 22, color: LUX.ivory },

  disclosure: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: LUX.border,
    backgroundColor: colors.scrim,
    overflow: 'hidden',
  },
  disclosureOpen: { borderColor: colors.border },
  disclosureHead: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 13 },
  disclosureIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  disclosureCopy: { flex: 1, gap: 1 },
  disclosureLabel: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: LUX.ivory },
  disclosureSummary: { fontFamily: fonts.sans, fontSize: 12, color: LUX.muted },
  disclosureBody: { paddingHorizontal: 13, paddingBottom: 14, gap: 12 },

  smart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  smartDisabled: { opacity: 0.55 },
  smartTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.gold },
}));
