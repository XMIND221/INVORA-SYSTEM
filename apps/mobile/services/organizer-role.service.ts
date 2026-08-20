import { supabase } from '@/lib/supabase';
import { switchActiveRole } from '@/services/permissions.service';
import type { AppRole } from '@/lib/role-capabilities';

const ORGANIZER_ROLES: AppRole[] = ['organisateur', 'admin'];
const SKIP_UPGRADE_ROLES: AppRole[] = ['partenaire', 'scanner', 'admin'];

function readRole(value: unknown): AppRole {
  const r = String(value ?? 'participant');
  if (
    r === 'organisateur' ||
    r === 'participant' ||
    r === 'partenaire' ||
    r === 'scanner' ||
    r === 'admin'
  ) {
    return r;
  }
  return 'participant';
}

/**
 * L'app mobile INVORA est orientée organisateur : un compte participant-only
 * (OTP / mot de passe sans metadata organisateur) doit pouvoir gérer ses Mother Cards.
 */
export async function ensureOrganizerRoleForMobileSession(userId: string): Promise<boolean> {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('primary_role, active_role')
    .eq('id', userId)
    .maybeSingle();

  if (error || !profile) return false;

  const primary = readRole(profile.primary_role);
  const active = readRole(profile.active_role);

  if (ORGANIZER_ROLES.includes(primary)) {
    if (primary === 'organisateur' && active !== 'organisateur') {
      try {
        await switchActiveRole('organisateur');
      } catch {
        /* best-effort */
      }
    }
    return false;
  }

  if (SKIP_UPGRADE_ROLES.includes(primary)) {
    return false;
  }

  const { error: updateError } = await supabase
    .from('profiles')
    .update({
      primary_role: 'organisateur',
      active_role: 'organisateur',
    })
    .eq('id', userId);

  if (updateError) {
    console.warn('[INVORA] ensureOrganizerRole failed:', updateError.message);
    return false;
  }

  return true;
}
