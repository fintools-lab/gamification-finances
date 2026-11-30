import path from "path";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import pkg from "./package.json";

// The deployed commit SHA: VITE_GIT_SHA when CI passes it explicitly, else the
// one Vercel sets on every build (system env var), else "dev" for local builds.
/* eslint-disable turbo/no-undeclared-env-vars -- build-time env, not a turbo task input */
const commitSha = process.env.VITE_GIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || "dev";
/* eslint-enable turbo/no-undeclared-env-vars */

// package.json `repository` → "https://github.com/owner/repo" (shown in the app).
const repoUrl = pkg.repository.url.replace(/^git\+/, "").replace(/\.git$/, "");

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        parserOpts: {
          plugins: ["decorators-legacy"],
        },
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Build-time globals — read them through `env` (src/config/env.ts). Declared as `string` in src/vite-env.d.ts.
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_COMMIT__: JSON.stringify(commitSha),
    __APP_REPO_URL__: JSON.stringify(repoUrl),
  },
});
