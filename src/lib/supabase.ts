import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';
import { getEnvConfigStatus } from './env';

export interface BackendAvailability {
  isConfigured: boolean;
  canPersistWrites: boolean;
  mode: 'demo' | 'supabase-ready';
  hostPreview: string | null;
  statusMessage: string;
  warnings: string[];
}

let cachedClient: SupabaseClient<Database> | null | undefined;

export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (cachedClient !== undefined) {
    return cachedClient;
  }

  const env = getEnvConfigStatus();
  if (!env.isSupabaseConfigured || !env.supabaseUrl || !env.supabaseAnonKey) {
    cachedClient = null;
    return cachedClient;
  }

  cachedClient = createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return cachedClient;
}

export function resetSupabaseClientForTests(): void {
  cachedClient = undefined;
}

export function getBackendAvailability(): BackendAvailability {
  const env = getEnvConfigStatus();
  if (!env.isSupabaseConfigured) {
    return {
      isConfigured: false,
      canPersistWrites: false,
      mode: 'demo',
      hostPreview: null,
      statusMessage:
        'Offline Pilot Mode active. Supabase env vars are not configured; SQL migrations (0001–0005) are prepared in supabase/migrations/ for deployment.',
      warnings: env.configWarnings,
    };
  }

  return {
    isConfigured: true,
    canPersistWrites: false,
    mode: 'supabase-ready',
    hostPreview: env.supabaseHostPreview,
    statusMessage:
      'Public Supabase client credentials detected. Apply supabase/migrations/0001–0005 and configure Auth policies to enable remote persistence.',
    warnings: env.configWarnings,
  };
}
