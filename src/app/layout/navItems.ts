import {
  CalendarDays,
  LayoutDashboard,
  ListChecks,
  type LucideIcon,
  PiggyBank,
  User,
  Wallet,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  /** Tab-bar label on phones, where ~70px fits about 9 characters. */
  shortLabel?: string;
  icon: LucideIcon;
  /** Match the path exactly (the index route). */
  end?: boolean;
}

// TODO(i18n)
/** The main destinations — the sidebar (≥ md) and the bottom tab bar (< md). */
export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Dashboard", shortLabel: "Home", icon: LayoutDashboard, end: true },
  { to: "/transactions", label: "Transactions", shortLabel: "Activity", icon: ListChecks },
  { to: "/budget", label: "Budget", icon: PiggyBank },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/accounts", label: "Accounts", icon: Wallet },
  { to: "/profile", label: "Profile", icon: User },
];
