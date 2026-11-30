import { NavLink } from "react-router";

import { NAV_ITEMS } from "@/app/layout/navItems";
import { cn } from "@/lib/utils";

/**
 * Tab bar for phones (below `md`), where a sidebar would eat the screen.
 * Fixed to the bottom, within thumb reach; pads for the iPhone home bar.
 */
export const BottomNav = () => (
  <nav
    aria-label="Main"
    className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
  >
    <ul className="grid grid-cols-5">
      {NAV_ITEMS.map(({ to, label, shortLabel, icon: Icon, end }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-xs font-medium transition-colors duration-fast ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                isActive ? "text-primary" : "text-muted-foreground",
              )
            }
          >
            <Icon size={20} aria-hidden />
            <span className="max-w-full truncate">{shortLabel ?? label}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
);
