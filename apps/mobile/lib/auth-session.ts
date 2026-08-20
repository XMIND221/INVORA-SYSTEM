import type { User } from '@supabase/supabase-js';
import type { QueryClient } from '@tanstack/react-query';
import { bootstrapAuthenticatedSession } from '@/services/auth-bootstrap.service';

/** Bootstrap session data after sign-in — redirect handled by PostLoginRedirect only. */
export async function finalizeAuthSession(
  user: User,
  channel: 'email' | 'sms' | 'password',
  queryClient: QueryClient,
): Promise<void> {
  const upgraded = await bootstrapAuthenticatedSession(user, channel === 'sms' ? 'sms' : channel);
  if (upgraded) {
    await queryClient.invalidateQueries({ queryKey: ['user-permissions'] });
    await queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
  }
}
