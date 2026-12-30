export interface EnvConfigStatus {
  supabaseUrl: string | null;
  supabaseAnonKey: string | null;
  keySource: 'VITE_SUPABASE_ANON_KEY' | 'VITE_SUPABASE_PUBLISHABLE_KEY' | null;
  mapStyleUrl: string | null;
  appMode: 'demo' | 'live';
  isSupabaseConfigured: boolean;
  supabaseHostPreview: string | null;
  configWarnings: string[];
}

function normalizeUrl(rawValue: unknown): string | null {
  if (typeof rawValue !== 'string') return null;
  const trimmed = rawValue.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString().replace(/\/$/, '');
  } catch {
    return null;
  }
}

function readPublicEnvString(rawValue: unknown): string | null {
  if (typeof rawValue !== 'string') return null;
  const trimmed = rawValue.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Checks only public VITE_* client configuration.
 * Supports VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_KEY.
 * Explicitly blocks service_role or sb_secret_* keys from frontend usage.
 */
export function getEnvConfigStatus(): EnvConfigStatus {
  const warnings: string[] = [];
  const rawUrl = import.meta.env.VITE_SUPABASE_URL;
  const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const rawPubKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const rawMapStyle = import.meta.env.VITE_MAP_STYLE_URL;
  const rawAppMode = import.meta.env.VITE_APP_MODE;

  const supabaseUrl = normalizeUrl(rawUrl);
  const anonKey = readPublicEnvString(rawAnonKey);
  const pubKey = readPublicEnvString(rawPubKey);
  const effectiveKey = anonKey ?? pubKey;
  const keySource = anonKey
    ? 'VITE_SUPABASE_ANON_KEY'
    : pubKey
      ? 'VITE_SUPABASE_PUBLISHABLE_KEY'
      : null;

  const mapStyleUrl = normalizeUrl(rawMapStyle);

  if (typeof rawUrl === 'string' && rawUrl.trim().length > 0 && !supabaseUrl) {
    warnings.push('VITE_SUPABASE_URL is present but is not a valid HTTP/HTTPS URL.');
  }

  if (Boolean(supabaseUrl) !== Boolean(effectiveKey)) {
    warnings.push(
      'Both VITE_SUPABASE_URL and a public key (VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_KEY) are required to initialize Supabase.'
    );
  }

  let suspiciousSecretDetected = false;
  if (
    effectiveKey &&
    (effectiveKey.toLowerCase().includes('service_role') ||
      effectiveKey.startsWith('sb_secret_'))
  ) {
    suspiciousSecretDetected = true;
    warnings.push(
      'Blocked secret key pattern in frontend env vars: service_role / sb_secret keys must never be exposed in browser code.'
    );
  }

  const isSupabaseConfigured =
    Boolean(supabaseUrl) && Boolean(effectiveKey) && !suspiciousSecretDetected;

  let supabaseHostPreview: string | null = null;
  if (supabaseUrl) {
    try {
      supabaseHostPreview = new URL(supabaseUrl).host;
    } catch {
      supabaseHostPreview = null;
    }
  }

  const appMode: 'demo' | 'live' =
    isSupabaseConfigured && rawAppMode !== 'demo' ? 'live' : 'demo';

  return {
    supabaseUrl,
    supabaseAnonKey: suspiciousSecretDetected ? null : effectiveKey,
    keySource: suspiciousSecretDetected ? null : keySource,
    mapStyleUrl,
    appMode,
    isSupabaseConfigured,
    supabaseHostPreview,
    configWarnings: warnings,
  };
}
