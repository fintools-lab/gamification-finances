import { describe, expect, it } from "vitest";

import { buildLabel, commitUrl, env, releaseUrl, shortCommit } from "@/config/env";

describe("buildLabel", () => {
  it("shows the version and the short commit SHA", () => {
    expect(buildLabel("0.3.0", "1a2b3c4d5e6f7890")).toBe("v0.3.0 · 1a2b3c4");
  });

  it("says 'dev' for local builds", () => {
    expect(buildLabel("0.3.0", "dev")).toBe("v0.3.0 · dev");
  });

  it("gets a semver version and a commit injected at build time", () => {
    expect(env.appVersion).toMatch(/^\d+\.\d+\.\d+/);
    expect(env.appCommit).not.toBe("");
  });
});

describe("build links", () => {
  const repo = "https://github.com/monzter50/gamification-finances";

  it("links the version to its release-please GitHub Release", () => {
    expect(releaseUrl("0.3.0", repo)).toBe(`${repo}/releases/tag/finances-gamification-v0.3.0`);
  });

  it("links the commit, except for local builds", () => {
    expect(commitUrl("1a2b3c4d5e6f", repo)).toBe(`${repo}/commit/1a2b3c4d5e6f`);
    expect(commitUrl("dev", repo)).toBeNull();
  });

  it("shortens the SHA to 7 characters", () => {
    expect(shortCommit("1a2b3c4d5e6f")).toBe("1a2b3c4");
    expect(shortCommit("dev")).toBe("dev");
  });

  it("reads the repo from package.json as a plain https URL", () => {
    expect(env.repoUrl).toBe(repo);
  });
});
