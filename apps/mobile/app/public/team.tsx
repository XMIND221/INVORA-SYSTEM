import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { PublicBackLink } from '@/components/public/PublicBackLink';
import { PublicCodeLookup } from '@/components/public/PublicCodeLookup';
import { StaffTeamMission } from '@/components/team/StaffTeamMission';
import { Screen } from '@/components/Screen';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { formatUserError } from '@/lib/user-error';
import { activateTeamInvite, fetchMyTeamDashboard } from '@/services/event-team.service';
import type { MyTeamDashboard } from '@/types/event-team';

export default function PublicTeamInviteScreen() {
  const params = useLocalSearchParams<{ token?: string; code?: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activated, setActivated] = useState<Record<string, unknown> | null>(null);
  const [dashboard, setDashboard] = useState<MyTeamDashboard | null>(null);

  useEffect(() => {
    const token = typeof params.token === 'string' ? params.token : '';
    if (token) void onActivate(token);
  }, [params.token]);

  async function onActivate(raw: string) {
    const value = raw.trim().replace(/^invora:\/\/team\//i, '');
    if (!value) return;
    setError(null);
    setBusy(true);
    try {
      const result = await activateTeamInvite(value);
      setActivated(result);
      const eventId = String(result.eventId ?? '');
      if (eventId) {
        const mine = await fetchMyTeamDashboard(eventId);
        setDashboard(mine);
      }
    } catch (e) {
      setError(formatUserError(e, 'auth'));
    } finally {
      setBusy(false);
    }
  }

  async function refreshDashboard() {
    const eventId = String(activated?.eventId ?? '');
    if (!eventId) return;
    const mine = await fetchMyTeamDashboard(eventId);
    setDashboard(mine);
  }

  if (busy && !activated) {
    return (
      <Screen title="Équipe INVORA">
        <LoadingState skeleton count={2} />
      </Screen>
    );
  }

  if (error && !activated) {
    return (
      <Screen title="Invitation équipe">
        <ErrorState message={error} onRetry={() => void onActivate(String(params.token ?? params.code ?? ''))} />
        <PublicBackLink />
      </Screen>
    );
  }

  if (activated) {
    const eventId = String(activated.eventId ?? '');
    const fallbackDashboard: MyTeamDashboard = dashboard?.found
      ? dashboard
      : {
          found: true,
          memberId: String(activated.memberId ?? ''),
          displayName: String(activated.displayName ?? 'Membre équipe'),
          missionLabel: String(activated.missionLabel ?? 'Équipe'),
          memberStatus: 'active',
          zoneAccess: Array.isArray(activated.zoneAccess)
            ? activated.zoneAccess.map(String)
            : [],
        };

    return (
      <Screen title={String(activated.eventTitle ?? 'Ma mission')} scroll>
        <StaffTeamMission
          eventId={eventId}
          dashboard={fallbackDashboard}
          onRefresh={() => void refreshDashboard()}
        />
        <PublicBackLink />
      </Screen>
    );
  }

  return (
    <Screen title="Rejoindre l'équipe" description="Entrez votre code ou scannez le QR d'invitation.">
      <PublicCodeLookup
        placeholder="Code TEAM-XXXXXX"
        busy={busy}
        onSubmit={(code) => void onActivate(code)}
      />
      <PublicBackLink />
    </Screen>
  );
}
