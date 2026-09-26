import type { User } from '@supabase/supabase-js';
import { ensureInvoraId } from '@/services/ecosystem-identity.service';
import { linkGuestAccessesToUser } from '@/services/guest-access.service';
import { reconcileUserInvitations } from '@/services/in-app-invite.service';
import { logAuthSession, type OtpChannel } from '@/services/passwordless-auth.service';
import { upsertDeviceSession } from '@/services/device-session.service';
import { supabase } from '@/lib/supabase';
import { ensureOrganizerRoleForMobileSession } from '@/services/organizer-role.service';

async function reconcileWallet(user: User): Promise<void> {
  try {
    await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('reconcile_user_wallet', {
      p_user_id: user.id,
      p_phone: user.phone ?? null,
      p_email: user.email ?? null,
    });
  } catch {
    /* wallet reconcile best-effort */
  }
}

export async function bootstrapAuthenticatedSession(
  user: User,
  channel: OtpChannel = 'email',
  isNewUser = false,
): Promise<boolean> {
  await upsertDeviceSession(user.id);
  let roleUpgraded = false;
  try {
    roleUpgraded = await ensureOrganizerRoleForMobileSession(user.id);
  } catch {
    /* organizer role best-effort */
  }
  try {
    await ensureInvoraId(user.id);
  } catch {
    /* identity provisioning best-effort */
  }
  await linkGuestAccessesToUser();
  try {
    await reconcileUserInvitations();
  } catch {
    /* invitations reconcile best-effort */
  }
  await reconcileWallet(user);
  await logAuthSession({ userId: user.id, channel, isNewUser });
  return roleUpgraded;
}
