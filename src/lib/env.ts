export interface EnvConfigStatus {
  supabaseUrl: string | null;
  supabaseAnonKey: string | null;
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

export function getEnvConfigStatus(): EnvConfigStatus {
  const warnings: string[] = [];
  const rawUrl = import.meta.env.VITE_SUPABASE_URL;
  const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const rawMapStyle = import.meta.env.VITE_MAP_STYLE_URL;
  const rawAppMode = import.meta.env.VITE_APP_MODE;

  const supabaseUrl = normalizeUrl(rawUrl);
  const supabaseAnonKey = readPublicEnvString(rawAnonKey);
  const mapStyleUrl = normalizeUrl(rawMapStyle);

  if (typeof rawUrl === 'string' && rawUrl.trim().length > 0 && !supabaseUrl) {
    warnings.push('VITE_SUPABASE_URL is present but is not a valid HTTP/HTTPS URL.');
  }

  if (Boolean(supabaseUrl) !== Boolean(supabaseAnonKey)) {
    warnings.push(
      'Both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are required to initialize Supabase.'
    );
  }

  let suspiciousSecretDetected = false;
  if (supabaseAnonKey && supabaseAnonKey.toLowerCase().includes('service_role')) {
    suspiciousSecretDetected = true;
    warnings.push(
      'Blocked suspicious key pattern in VITE_SUPABASE_ANON_KEY: service_role keys must never be exposed in frontend env vars.'
    );
  }

  const isSupabaseConfigured =
    Boolean(supabaseUrl) && Boolean(supabaseAnonKey) && !suspiciousSecretDetected;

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
    supabaseAnonKey: suspiciousSecretDetected ? null : supabaseAnonKey,
    mapStyleUrl,
    appMode,
    isSupabaseConfigured,
    supabaseHostPreview,
    configWarnings: warnings,
  };
}
