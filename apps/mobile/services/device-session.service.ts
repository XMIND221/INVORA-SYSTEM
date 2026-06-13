import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getDeviceId } from '@/lib/device-id';
import { supabase } from '@/lib/supabase';

export async function upsertDeviceSession(userId?: string | null): Promise<void> {
  const deviceId = await getDeviceId();
  const appVersion = Constants.expoConfig?.version ?? null;
  const platform = Platform.OS;

  await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('upsert_device_session', {
    p_device_id: deviceId,
    p_device_fingerprint: null,
    p_user_id: userId ?? null,
    p_platform: platform,
    p_app_version: appVersion,
  });
}
