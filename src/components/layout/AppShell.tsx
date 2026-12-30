import { useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { APP_ROUTES } from '@/services/navigationService';
import { ToastViewport } from '@/components/common';
import { MobileBottomNav } from './MobileBottomNav';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

function resolveRouteTitle(pathname: string): string {
  if (pathname === '/') return 'Market Dashboard';
  if (pathname.startsWith('/localities')) return 'Locality Intelligence';
  if (pathname.startsWith('/properties')) return 'Property Details';
  const match = APP_ROUTES.find((route) => route.navPath === pathname);
  return match?.label ?? 'LANDX Terminal';
}

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pageTitle = resolveRouteTitle(location.pathname);

  return (
    <div className="min-h-screen bg-canvas text-text-primary flex">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          pageTitle={pageTitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-24 md:pb-8 max-w-[1440px] w-full mx-auto space-y-6">
          {children}
        </main>
      </div>

      <MobileBottomNav onOpenMenu={() => setMobileMenuOpen(true)} />
      <ToastViewport />
    </div>
  );
}

