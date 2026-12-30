import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  SectionHeader,
} from '@/components/common';

export function ResetPasswordPage() {
  const { isConfigured, session, sendPasswordReset, updatePassword } = useAuth();
  const { pushToast } = useToast();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setBusy(true);
    const res = await sendPasswordReset(email.trim());
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.message);
    } else {
      setStatusMsg(res.message);
      pushToast({ title: 'Password recovery email requested', variant: 'info' });
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    const res = await updatePassword(newPassword);
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.message);
    } else {
      setStatusMsg(res.message);
      setNewPassword('');
      pushToast({ title: 'Password updated', variant: 'success' });
    }
  };

  return (
    <div className="max-w-md mx-auto py-6 space-y-6">
      <SectionHeader
        title="Password Recovery"
        subtitle="Request a secure Supabase Auth password recovery link or set a new password while authenticated."
      />

      <Card>
        <CardHeader>
          <div>
            <CardTitle>{session ? 'Set New Password' : 'Send Recovery Email'}</CardTitle>
            <CardDescription>
              {session
                ? 'Active recovery or authenticated session detected.'
                : 'Enter your account email to receive a password reset link.'}
            </CardDescription>
          </div>
          <LockKeyhole className="h-4 w-4 text-info" aria-hidden="true" />
        </CardHeader>

        <CardContent>
          {session ? (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <Input
                label="New Password"
                type="password"
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" className="w-full" loading={busy}>
                Update Password
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRequestReset} className="space-y-4">
              <Input
                label="Registered Email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                loading={busy}
                disabled={!isConfigured}
              >
                Send Password Reset Link
              </Button>
            </form>
          )}

          {errorMsg ? (
            <p role="alert" className="mt-3 text-xs text-negative bg-negative/10 border border-negative/30 rounded-lg p-2.5">
              {errorMsg}
            </p>
          ) : null}

          {statusMsg ? (
            <p role="status" className="mt-3 text-xs text-positive bg-positive/10 border border-positive/30 rounded-lg p-2.5">
              {statusMsg}
            </p>
          ) : null}

          <div className="mt-4 text-xs text-center">
            <Link to="/login" className="text-info hover:underline">
              Back to Sign In →
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
