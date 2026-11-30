import { commitUrl, env, releaseUrl, shortCommit } from "@/config/env";
import { cn } from "@/lib/utils";

interface BuildInfoProps {
  /** Narrow sidebar: show only the version. */
  collapsed: boolean;
}

const LINK =
  "rounded underline-offset-2 transition-colors duration-fast ease-standard hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

// TODO(i18n)
/**
 * Which build is running, so a bug report can name it: the version opens its
 * GitHub Release, the short SHA opens the commit. Local builds show "dev".
 */
export const BuildInfo = ({ collapsed }: BuildInfoProps) => {
  const commitHref = commitUrl();

  return (
    <p
      className={cn(
        "pt-4 font-mono text-xs text-muted-foreground tabular-nums",
        collapsed ? "text-center" : "px-3",
      )}
    >
      <a
        href={releaseUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className={LINK}
        aria-label={`Version ${env.appVersion} release notes (opens in a new tab)`}
      >
        v{env.appVersion}
      </a>
      {!collapsed && (
        <>
          {" · "}
          {commitHref ? (
            <a
              href={commitHref}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
              title={env.appCommit}
              aria-label={`Commit ${shortCommit()} (opens in a new tab)`}
            >
              {shortCommit()}
            </a>
          ) : (
            shortCommit()
          )}
        </>
      )}
    </p>
  );
};
