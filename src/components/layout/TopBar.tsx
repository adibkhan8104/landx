import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Database, Menu, Shield, UserCircle2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { getBackendAvailability } from '@/lib/supabase';
import { useDemoSession } from '@/hooks/useDemoSession';
import { Badge } from '@/components/common';
import { SearchCommandBar } from '@/components/forms/SearchCommandBar';

export interface TopBarProps {
  pageTitle: string;
  onOpenMobileMenu: () => void;
}

export function TopBar({ pageTitle, onOpenMobileMenu }: TopBarProps) {
  const {
    user,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useDemoSession();
  const backend = getBackendAvailability();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-border bg-panel/95 backdrop-blur-sm px-3 sm:px-5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-lg p-1.5 text-text-secondary hover:bg-panel-elevated hover:text-text-primary border border-border"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="hidden xl:flex items-center gap-2 min-w-0">
          <span className="text-xs font-medium text-text-muted">MMR / Kurla Pilot</span>
          <span className="text-text-muted">/</span>
          <span className="text-xs font-semibold text-text-primary truncate">{pageTitle}</span>
        </div>
      </div>

      <div className="flex-1 flex justify-center max-w-md">
        <SearchCommandBar />
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Link
          to="/settings"
          className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas/80 px-2.5 py-1 text-[11px] font-medium text-text-secondary hover:border-border-strong hover:text-text-primary"
          title={backend.statusMessage}
        >
          <Database className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
          <span>{backend.isConfigured ? 'Supabase Env Ready' : 'Local Pilot Mode'}</span>
        </Link>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label={`Notifications (${unreadNotificationsCount} unread)`}
            aria-expanded={notifOpen}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-canvas/80 text-text-secondary hover:bg-panel-elevated hover:text-text-primary"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadNotificationsCount > 0 ? (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-positive px-1 text-[10px] font-bold text-[#071310]">
                {unreadNotificationsCount}
              </span>
            ) : null}
          </button>

          {notifOpen ? (
            <div
              role="region"
              aria-label="Notification panel"
              className="absolute right-0 top-11 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-terminal border border-border-strong bg-panel shadow-dropdown"
            >
              <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
                <span className="text-xs font-semibold text-text-primary">Terminal Notices</span>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1 text-[11px] text-info hover:underline"
                >
                  <CheckCheck className="h-3 w-3" aria-hidden="true" />
                  <span>Mark all read</span>
                </button>
              </div>
              <ul className="divide-y divide-border max-h-72 overflow-y-auto">
                {notifications.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => markNotificationRead(item.id)}
                      className={cn(
                        'w-full text-left px-3.5 py-2.5 hover:bg-panel-elevated transition-colors',
                        !item.read && 'bg-panel-elevated/40'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-text-primary">{item.title}</span>
                        {!item.read ? (
                          <span className="h-2 w-2 rounded-full bg-positive shrink-0" />
                        ) : null}
                      </div>
                      <p className="mt-1 text-[11px] text-text-secondary leading-snug">{item.detail}</p>
                      <p className="mt-1 text-[10px] text-text-muted">{item.timestamp}</p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-label="User profile and role status"
            aria-expanded={profileOpen}
            className="flex items-center gap-2 rounded-lg border border-border bg-canvas/80 px-2.5 h-9 text-xs text-text-primary hover:bg-panel-elevated"
          >
            <UserCircle2 className="h-4 w-4 text-info shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline font-medium">{user.displayName}</span>
          </button>

          {profileOpen ? (
            <div
              role="region"
              aria-label="Account summary"
              className="absolute right-0 top-11 z-40 w-72 rounded-terminal border border-border-strong bg-panel p-3.5 shadow-dropdown space-y-3"
            >
              <div className="flex items-start justify-between gap-2 border-b border-border pb-2.5">
                <div>
                  <p className="text-xs font-semibold text-text-primary">{user.displayName}</p>
                  <p className="text-[11px] text-text-muted">
                    {user.isAuthenticated ? user.email : 'Unauthenticated Pilot Session'}
                  </p>
                </div>
                <Badge variant="info">{user.activeRole}</Badge>
              </div>

              <div className="rounded-lg border border-border bg-canvas/70 p-2.5 text-[11px] text-text-secondary space-y-1">
                <div className="flex items-center gap-1.5 font-medium text-text-primary">
                  <Shield className="h-3.5 w-3.5 text-positive" aria-hidden="true" />
                  <span>Role &amp; Privacy Guardrails</span>
                </div>
                <p>
                  New accounts default to <code className="text-text-primary">buyer_investor</code>.
                  Owner, Builder, and Admin rights require RLS verification.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <Link
                  to="/investor"
                  onClick={() => setProfileOpen(false)}
                  className="rounded-md border border-border px-2.5 py-1.5 text-text-secondary hover:bg-panel-elevated hover:text-text-primary"
                >
                  Investor Desk
                </Link>
                <Link
                  to="/watchlist"
                  onClick={() => setProfileOpen(false)}
                  className="rounded-md border border-border px-2.5 py-1.5 text-text-secondary hover:bg-panel-elevated hover:text-text-primary"
                >
                  Watchlist
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setProfileOpen(false)}
                  className="rounded-md border border-border px-2.5 py-1.5 text-text-secondary hover:bg-panel-elevated hover:text-text-primary"
                >
                  Admin CSV
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="rounded-md border border-border px-2.5 py-1.5 text-text-secondary hover:bg-panel-elevated hover:text-text-primary"
                >
                  Settings
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
