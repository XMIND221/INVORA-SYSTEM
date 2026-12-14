/**
 * Équipe (établissement) — les personnes qui accueillent et scannent sur place.
 * Ligne de chiffres fine, invitation compacte (nom + contact + mission),
 * liste serrée des membres. Les données viennent de l'équipe réelle du lieu.
 */
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { Share, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { LuxField } from '@/components/professional/onboarding/OnboardingKit';
import { feedback } from '@/lib/feedback';
import { professionalApplicationService } from '@/services/professional-application.service';
import { inviteTeamMember, listTeamMembersSafe } from '@/services/event-team.service';
import type { TeamInviteResult, TeamMemberRow, TeamMission } from '@/types/event-team';
import { fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  LUX,
  VenueCard,
  VenueChip,
  VenueGuideEmpty,
  VenueHead,
  VenuePill,
  VenueRoundAction,
  VenueRow,
  VenueScroll,
  VenueStatLine,
} from '@/components/professional/venue/VenueUi';

const MISSIONS: { id: TeamMission; label: string; icon: 'people-outline' | 'scan-outline' | 'briefcase-outline' }[] = [
  { id: 'accueil', label: 'Accueil', icon: 'people-outline' },
  { id: 'scanner', label: 'Scanner', icon: 'scan-outline' },
  { id: 'coordination', label: 'Coordination', icon: 'briefcase-outline' },
];

const STATUS: Record<TeamMemberRow['memberStatus'], { label: string; tone: 'ok' | 'wait' | 'off' }> = {
  invited: { label: 'INVITÉ', tone: 'wait' },
  active: { label: 'ACTIF', tone: 'ok' },
  on_break: { label: 'PAUSE', tone: 'wait' },
  offline: { label: 'HORS LIGNE', tone: 'off' },
  departed: { label: 'PARTI', tone: 'off' },
  inactive: { label: 'INACTIF', tone: 'off' },
};

export function VenueTeamWorkspace() {
  useTheme();
  const router = useRouter();
  const [eventId, setEventId] = useState<string | null | undefined>(undefined);
  const [members, setMembers] = useState<TeamMemberRow[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [mission, setMission] = useState<TeamMission>('accueil');
  const [sending, setSending] = useState(false);
  const [lastInvite, setLastInvite] = useState<TeamInviteResult | null>(null);

  const load = useCallback(async () => {
    const app = await professionalApplicationService.myApplication().catch(() => null);
    const id = app?.venueEventId ?? null;
    setEventId(id);
    if (id) setMembers(await listTeamMembersSafe(id));
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  async function invite() {
    if (!eventId) return;
    const c = contact.trim();
    if (!name.trim()) {
      feedback.error('Indiquez le nom de la personne.');
      return;
    }
    const isEmail = c.includes('@');
    setSending(true);
    try {
      const res = await inviteTeamMember({
        eventId,
        mission,
        displayName: name.trim(),
        email: isEmail ? c : undefined,
        phone: !isEmail && c ? c : undefined,
      });
      setLastInvite(res);
      setName('');
      setContact('');
      setInviteOpen(false);
      feedback.success('Invitation créée.');
      await load();
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'L’invitation n’a pas pu être créée.');
    } finally {
      setSending(false);
    }
  }

  async function shareInvite(link: string) {
    try {
      await Share.share({ message: `Rejoignez l’équipe sur INVORA : ${link}` });
    } catch {
      await Clipboard.setStringAsync(link);
      feedback.success('Lien copié.');
    }
  }

  if (eventId === undefined) return <LoadingState message="Chargement de l’équipe…" />;
  if (eventId === null) {
    return (
      <EmptyState
        icon="business"
        title="Aucun établissement"
        description="Créez d’abord votre établissement pour inviter votre équipe."
        actionLabel="Créer mon établissement"
        onAction={() => router.push('/(tabs)/compte/professionnel/etablissement/creer' as never)}
      />
    );
  }

  const active = members.filter((m) => m.memberStatus === 'active' || m.memberStatus === 'on_break').length;
  const invited = members.filter((m) => m.memberStatus === 'invited').length;

  const inviteForm = (
    <VenueCard kicker="INVITER" aside={
      members.length ? (
        <PressableClean onPress={() => setInviteOpen(false)} pressedOpacity={0.8} hitSlop={8}>
          <Text style={styles.link}>Fermer</Text>
        </PressableClean>
      ) : null
    }>
      <View style={styles.chips}>
        {MISSIONS.map((m) => (
          <VenueChip key={m.id} label={m.label} icon={m.icon} on={mission === m.id} onPress={() => setMission(m.id)} />
        ))}
      </View>
      <LuxField label="Nom" icon="person-outline" value={name} onChangeText={setName} placeholder="Prénom Nom" />
      <LuxField
        label="Téléphone ou e-mail"
        icon="call-outline"
        optional
        value={contact}
        onChangeText={setContact}
        placeholder="77 000 00 00"
        autoCapitalize="none"
      />
      <PressableClean
        style={[styles.send, sending && { opacity: 0.6 }]}
        onPress={() => void invite()}
        disabled={sending}
        pressedOpacity={0.9}
        accessibilityRole="button"
      >
        <InvoraIon name="paper-plane-outline" size={15} color={LUX.onGold} />
        <Text style={styles.sendTxt}>{sending ? 'Création…' : 'Créer l’invitation'}</Text>
      </PressableClean>
    </VenueCard>
  );

  return (
    <VenueScroll refreshing={refreshing} onRefresh={() => void onRefresh()}>
      <VenueHead
        kicker="ÉQUIPE"
        title="Votre équipe"
        meta="Accueil, scan et coordination sur place"
        right={<VenueRoundAction icon="person-add-outline" label="Inviter" onPress={() => setInviteOpen(true)} />}
      />

      {lastInvite?.inviteLink ? (
        <VenueCard kicker="INVITATION PRÊTE">
          <VenueRow
            icon="link-outline"
            title={lastInvite.inviteCode ? `Code ${lastInvite.inviteCode}` : 'Lien d’invitation'}
            meta={lastInvite.inviteLink.replace(/^https?:\/\//i, '')}
            right={
              <View style={styles.inviteActions}>
                <PressableClean onPress={() => void Clipboard.setStringAsync(lastInvite.inviteLink).then(() => feedback.success('Lien copié.'))} hitSlop={8}>
                  <InvoraIon name="copy-outline" size={16} color={LUX.gold} />
                </PressableClean>
                <PressableClean onPress={() => void shareInvite(lastInvite.inviteLink)} hitSlop={8}>
                  <InvoraIon name="share-social-outline" size={16} color={LUX.gold} />
                </PressableClean>
              </View>
            }
            last
          />
        </VenueCard>
      ) : null}

      {members.length === 0 ? (
        <>
          <VenueGuideEmpty
            icon="people-outline"
            title="Invitez votre première personne"
            hint="Elle reçoit un lien pour rejoindre le lieu et scanner les accès."
          />
          {inviteForm}
        </>
      ) : (
        <>
          <VenueStatLine
            items={[
              { label: 'Membres', value: String(members.length) },
              { label: 'Actifs', value: String(active), tone: active ? 'ok' : 'default' },
              { label: 'Invités', value: String(invited) },
            ]}
          />
          {inviteOpen ? inviteForm : null}
          <VenueCard kicker="MEMBRES">
            {members.map((m, i) => {
              const st = STATUS[m.memberStatus] ?? STATUS.inactive;
              return (
                <VenueRow
                  key={m.id}
                  icon={m.mission === 'scanner' ? 'scan-outline' : m.mission === 'coordination' ? 'briefcase-outline' : 'person-outline'}
                  title={m.displayName || m.email || m.phone || 'Membre'}
                  meta={[m.missionLabel, m.phone || m.email].filter(Boolean).join(' · ')}
                  right={<VenuePill label={st.label} tone={st.tone} />}
                  last={i === members.length - 1}
                />
              );
            })}
          </VenueCard>
        </>
      )}
    </VenueScroll>
  );
}

const styles = createThemedStyles(() => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  link: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.gold },
  send: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: LUX.goldBright,
  },
  sendTxt: { fontFamily: fonts.sansBold, fontSize: 13.5, color: LUX.onGold },
  inviteActions: { flexDirection: 'row', gap: 14 },
}));
