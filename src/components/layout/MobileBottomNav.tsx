import { NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { cn } from '@/lib/cn';
import { APP_ROUTES, MOBILE_PRIMARY_ROUTE_IDS } from '@/services/navigationService';
import { RouteIcon } from './RouteIcon';

export function MobileBottomNav({ onOpenMenu }: { onOpenMenu: () => void }) {
  const primaryRoutes = APP_ROUTES.filter((route) =>
    MOBILE_PRIMARY_ROUTE_IDS.includes(route.id)
  );

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-panel/95 backdrop-blur-sm md:hidden"
    >
      <div className="grid grid-cols-5 h-16">
        {primaryRoutes.map((route) => (
          <NavLink
            key={route.id}
            to={route.navPath}
            end={route.path === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors',
                isActive ? 'text-positive' : 'text-text-secondary hover:text-text-primary'
              )
            }
          >
            <RouteIcon name={route.iconName} className="h-4 w-4" />
            <span className="truncate max-w-full">{route.shortLabel}</span>
          </NavLink>
        ))}

        <button
          type="button"
          onClick={onOpenMenu}
          className="flex flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium text-text-secondary hover:text-text-primary"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>More</span>
        </button>
      </div>
    </nav>
  );
}

