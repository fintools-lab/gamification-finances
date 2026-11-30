import { commitUrl, env, releaseUrl, shortCommit } from "@/config/env";
import { cn } from "@/lib/utils";

interface BuildInfoProps {
  /**
   * When to show only the version (narrow spaces): never, always, or below
   * `lg` (the sidebar is an icon rail on tablets).
   */
  compact?: "never" | "always" | "below-lg";
}

const LINK =
  "rounded underline-offset-2 transition-colors duration-fast ease-standard hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

// TODO(i18n)
/**
 * Which build is running, so a bug report can name it: the version opens its
 * GitHub Release, the short SHA opens the commit. Local builds show "dev".
 */
export const BuildInfo = ({ compact = "never" }: BuildInfoProps) => {
  const commitHref = commitUrl();

  return (
    <p
      className={cn(
        "pt-4 font-mono text-xs text-muted-foreground tabular-nums",
        compact === "never" && "px-3",
        compact === "always" && "text-center",
        compact === "below-lg" && "text-center lg:px-3 lg:text-left",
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
      {compact !== "always" && (
        <span className={compact === "below-lg" ? "hidden lg:inline" : undefined}>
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
        </span>
      )}
    </p>
  );
};
