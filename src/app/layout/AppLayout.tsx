import { Suspense } from "react";
import { Outlet } from "react-router";

import { BottomNav } from "@/app/layout/BottomNav";
import { BuildInfo } from "@/app/layout/BuildInfo";
import { GithubIcon } from "@/app/layout/GithubIcon";
import { Sidebar } from "@/app/layout/Sidebar";
import { useAuth } from "@/app/providers/AuthProvider";
import { PageFallback } from "@/app/routes/PageFallback";
import { Button } from "@/components/ui";
import { env } from "@/config/env";
import { useSnackbar } from "@/shared/hooks";
import { ThemeToggle } from "@/shared/theme";

// TODO(i18n)
/**
 * The signed-in shell. Phones (< md): header + bottom tab bar. Tablets: icon
 * rail. Desktop (≥ lg): full sidebar. Pages render in the <Outlet>.
 */
export const AppLayout = () => {
  const { logout } = useAuth();
  const snackbar = useSnackbar();

  // logout() never rejects: the local session is always cleared.
  const handleLogout = async () => {
    await logout();
    snackbar.success({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
  };

  return (
    <div className="flex min-h-screen bg-background font-sans antialiased">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b">
          <div className="container mx-auto flex h-16 items-center justify-between gap-2 px-4 md:justify-end">
            {/* Phones have no sidebar, so the brand sits in the header. */}
            <span className="text-lg font-bold text-primary md:hidden">LOGO</span>
            <div className="flex items-center gap-1 sm:gap-2">
              <Button asChild variant="ghost" size="icon">
                <a
                  href={env.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Source code on GitHub (opens in a new tab)"
                >
                  <GithubIcon className="h-4 w-4" />
                </a>
              </Button>
              <ThemeToggle />
              <Button onClick={handleLogout} className="ml-1 sm:ml-2">
                Logout
              </Button>
            </div>
          </div>
        </header>

        {/* Bottom padding keeps the last content above the phone tab bar. */}
        <main className="container mx-auto flex-1 px-4 py-6 pb-24 md:pb-6">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
          <div className="mt-8 md:hidden">
            <BuildInfo compact="never" />
          </div>
        </main>
      </div>

      <BottomNav />
    </div>
  );
};
