import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, CheckCircle2, Database, Lock, ShieldCheck } from 'lucide-react';
import { getEnvConfigStatus } from '@/lib/env';
import {
  checkSupabaseConnection,
  getBackendAvailability,
  type ConnectionHealthCheck,
} from '@/lib/supabase';
import { ROLE_DEFINITIONS } from '@/types/auth';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  SectionHeader,
  Select,
} from '@/components/common';

export function ProfileSettingsPage() {
  const env = getEnvConfigStatus();
  const backend = getBackendAvailability();
  const { authUser, profile, roles, updateProfile, myRoleRequests } = useAuth();
  const { pushToast } = useToast();

  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [areaDisplayUnit, setAreaDisplayUnit] = useState<'sqft' | 'sqm' | 'acre'>(
    profile?.preferredAreaUnit ?? 'sqft'
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const [health, setHealth] = useState<ConnectionHealthCheck | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone ?? '');
      setAreaDisplayUnit(profile.preferredAreaUnit);
    }
  }, [profile]);

  const handleCheckConnection = async () => {
    setCheckingHealth(true);
    const res = await checkSupabaseConnection();
    setHealth(res);
    setCheckingHealth(false);
    pushToast({
      title: res.schemaReady
        ? 'Supabase database connection verified'
        : 'Connection check reported missing config or schema',
      description: res.error ?? `geo_nodes count: ${res.geoNodeCount} (${res.latencyMs}ms)`,
      variant: res.schemaReady ? 'success' : 'warning',
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    const res = await updateProfile({ fullName, phone, preferredAreaUnit: areaDisplayUnit });
    setSavingProfile(false);
    pushToast({
      title: res.ok ? 'Profile saved' : 'Cannot save profile',
      description: res.message,
      variant: res.ok ? 'success' : 'warning',
    });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Profile & Settings"
        subtitle="Manage your profile, check live Supabase connection & schema readiness, and inspect role permissions."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Supabase &amp; PostGIS Connection Diagnostics</CardTitle>
              <CardDescription>
                Supports VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_KEY; never exposes secret keys.
              </CardDescription>
            </div>
            <Database className="h-4 w-4 text-info" aria-hidden="true" />
          </CardHeader>

          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-border bg-canvas/70 px-3 py-2.5">
              <span className="text-text-secondary">Client Configuration</span>
              <Badge variant={env.isSupabaseConfigured ? 'positive' : 'warning'}>
                {env.isSupabaseConfigured ? `Configured (${env.keySource})` : 'Unconfigured (.env.local missing)'}
              </Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border bg-canvas/70 px-3 py-2.5">
              <span className="text-text-secondary">Supabase Host</span>
              <span className="font-mono text-text-primary">
                {backend.hostPreview ?? 'Not set (.env.local)'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border bg-canvas/70 px-3 py-2.5">
              <span className="text-text-secondary">SQL Migrations</span>
              <Badge variant="positive">0001–0009 Ready</Badge>
            </div>
            <p className="text-text-secondary leading-relaxed">{backend.statusMessage}</p>

            {backend.warnings.length > 0 ? (
              <div className="rounded-lg border border-negative/40 bg-negative/10 p-3 text-negative space-y-1">
                {backend.warnings.map((w) => (
                  <p key={w}>{w}</p>
                ))}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                size="sm"
                variant="primary"
                loading={checkingHealth}
                onClick={handleCheckConnection}
                leftIcon={<Activity className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Test Live Supabase Connection
              </Button>
            </div>

            {health ? (
              <div
                className={`rounded-lg border p-3 space-y-1 ${
                  health.schemaReady
                    ? 'border-positive/40 bg-positive/10'
                    : 'border-warning/40 bg-warning/10'
                }`}
              >
                <p className="font-semibold text-text-primary">
                  {health.schemaReady
                    ? `Connected & Verified (${health.latencyMs}ms • ${health.geoNodeCount} geo_nodes)`
                    : 'Connection / Schema Check Failed'}
                </p>
                {health.error ? <p className="text-text-secondary">{health.error}</p> : null}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Authenticated Profile &amp; Preferences</CardTitle>
              <CardDescription>
                {authUser ? `Signed in as ${authUser.email}` : 'Sign in to persist profile preferences.'}
              </CardDescription>
            </div>
            {authUser ? (
              <Badge variant="positive">{roles.join(', ')}</Badge>
            ) : (
              <Link to="/login">
                <Button size="sm" variant="outline">Sign In</Button>
              </Link>
            )}
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={!authUser}
              />
              <Input
                label="Phone Number (Private)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={!authUser}
              />
              <Select
                label="Preferred Display Area Unit"
                value={areaDisplayUnit}
                onChange={(e) => setAreaDisplayUnit(e.target.value as 'sqft' | 'sqm' | 'acre')}
                options={[
                  { value: 'sqft', label: 'Square Feet (sq ft) — MMR Standard' },
                  { value: 'sqm', label: 'Square Metres (sq m) — RERA Metric' },
                  { value: 'acre', label: 'Acres — Land Parcels' },
                ]}
              />

              <Button
                type="submit"
                size="sm"
                variant="secondary"
                loading={savingProfile}
                disabled={!authUser}
              >
                Save Profile to Database
              </Button>
            </form>

            {myRoleRequests.length > 0 ? (
              <div className="mt-4 pt-3 border-t border-border space-y-1.5 text-xs">
                <p className="font-semibold text-text-primary">My Role Verification Requests</p>
                {myRoleRequests.map((req) => (
                  <div key={req.id} className="flex items-center justify-between gap-2">
                    <span className="text-text-secondary">
                      {req.requestedRole} ({req.organizationName || 'Personal'})
                    </span>
                    <Badge
                      variant={
                        req.status === 'approved'
                          ? 'positive'
                          : req.status === 'rejected'
                            ? 'negative'
                            : 'warning'
                      }
                    >
                      {req.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>LANDX Role Architecture &amp; Escalation Protections</CardTitle>
            <CardDescription>
              Users default to buyer_investor. Elevated roles are enforced via PostgreSQL RLS and SECURITY DEFINER RPCs.
            </CardDescription>
          </div>
          <ShieldCheck className="h-4 w-4 text-positive" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.values(ROLE_DEFINITIONS).map((def) => (
              <div
                key={def.role}
                className="rounded-lg border border-border bg-canvas/70 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-text-primary">{def.label}</span>
                  <Badge
                    variant={
                      def.role === 'admin'
                        ? 'negative'
                        : def.role === 'buyer_investor'
                          ? 'positive'
                          : 'warning'
                    }
                  >
                    {def.role === 'admin' ? (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Server-only
                      </span>
                    ) : (
                      def.role
                    )}
                  </Badge>
                </div>
                <p className="text-xs text-text-secondary">{def.summary}</p>
                <p className="text-[11px] font-medium text-info">{def.approvalRule}</p>
                <ul className="space-y-1 text-[11px] text-text-muted pt-1">
                  {def.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-positive shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
