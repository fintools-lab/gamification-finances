import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router";

import { BuildInfo } from "@/app/layout/BuildInfo";
import { NAV_ITEMS } from "@/app/layout/navItems";
import { cn } from "@/lib/utils";

/**
 * Side navigation from `md` up. Tablets (md–lg) always get the icon rail;
 * from `lg` it's the full sidebar, which the user can collapse to the rail.
 * Labels are `sr-only` in the rail, so links keep their accessible names.
 */
export const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  // Full width only from `lg`, and only when not collapsed by the user.
  const wide = collapsed ? "hidden" : "hidden lg:inline";

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r bg-card px-4 py-6 transition-[width] duration-base ease-standard md:flex",
        collapsed ? "w-sidebar-collapsed" : "w-sidebar-collapsed lg:w-sidebar",
      )}
    >
      <button
        className={cn(
          "absolute -right-3 top-6 z-10 hidden h-6 w-6 items-center justify-center rounded-full border bg-muted shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:flex",
        )}
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>

      <div className="mb-8 flex h-16 items-center justify-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-2xl font-bold text-primary">
          <span className={wide}>LOGO</span>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-2" aria-label="Main">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={label}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2 rounded px-3 py-2 text-sm font-medium transition-colors duration-fast ease-standard hover:bg-muted/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive ? "bg-muted/80 text-primary" : "text-muted-foreground",
                collapsed ? "justify-center" : "justify-center lg:justify-start",
              )
            }
          >
            <Icon size={20} aria-hidden />
            <span className={collapsed ? "sr-only" : "sr-only lg:not-sr-only lg:ml-2"}>
              {label}
            </span>
          </NavLink>
        ))}
      </nav>

      <BuildInfo compact={collapsed ? "always" : "below-lg"} />
    </aside>
  );
};
