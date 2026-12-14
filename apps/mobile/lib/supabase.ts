import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { env } from '@/lib/env';

export const supabase = createClient(env.supabaseUrl, env.supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    // Le code revient dans l’adresse (`?code=`). Le jeton dans le # est souvent perdu au retour du téléphone.
    flowType: 'pkce',
    // Sur téléphone, le verrou interne de supabase-js peut ne jamais se libérer.
    // getSession reste alors bloqué et l’écran « Connexion… » ne part pas.
    lock: async <R>(_name: string, _acquireTimeout: number, fn: () => Promise<R>) => fn(),
  },
});
