import { afterEach, describe, expect, it, vi } from 'vitest';
import { getEnvConfigStatus } from '@/lib/env';
import {
  checkSupabaseConnection,
  getBackendAvailability,
  getSupabaseClient,
  resetSupabaseClientForTests,
} from '@/lib/supabase';

describe('Phase 3 Supabase configuration, key safety, and connection probe', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    resetSupabaseClientForTests();
  });

  it('supports VITE_SUPABASE_PUBLISHABLE_KEY when VITE_SUPABASE_ANON_KEY is absent', () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example-project.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_demo_key_12345');

    const env = getEnvConfigStatus();
    expect(env.isSupabaseConfigured).toBe(true);
    expect(env.keySource).toBe('VITE_SUPABASE_PUBLISHABLE_KEY');
    expect(env.supabaseHostPreview).toBe('example-project.supabase.co');

    const client = getSupabaseClient();
    expect(client).not.toBeNull();
    expect(getBackendAvailability().canPersistWrites).toBe(true);
  });

  it('blocks service_role or sb_secret keys from ever initializing frontend Supabase client', () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example-project.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'sb_secret_dangerous_key_999');

    const env = getEnvConfigStatus();
    expect(env.isSupabaseConfigured).toBe(false);
    expect(env.supabaseAnonKey).toBeNull();
    expect(env.configWarnings[0]).toContain('Blocked secret key pattern');
    expect(getSupabaseClient()).toBeNull();
  });

  it('honestly reports unconfigured status in checkSupabaseConnection() when env vars are missing', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '');
    resetSupabaseClientForTests();

    const health = await checkSupabaseConnection();
    expect(health.configured).toBe(false);
    expect(health.reachable).toBe(false);
    expect(health.schemaReady).toBe(false);
    expect(health.error).toContain('not configured');
  });
});
