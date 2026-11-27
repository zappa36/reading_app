import type { NextConfig } from "next";
import { execSync } from "node:child_process";

// Which version is live, shown on the "What's new" page (/changelog).
function commitId(): string {
  const vercelSha = process.env.VERCEL_GIT_COMMIT_SHA;
  if (vercelSha) return vercelSha.slice(0, 7);
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "unknown";
  }
}

// Worked out once, so every part of the build gets the same time.
process.env.APP_BUILD_TIME ||= new Date().toISOString();
const { VERCEL_GIT_REPO_OWNER: owner, VERCEL_GIT_REPO_SLUG: slug } = process.env;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  env: {
    APP_BUILD_TIME: process.env.APP_BUILD_TIME,
    APP_COMMIT: commitId(),
    APP_REPO_URL: owner && slug ? `https://github.com/${owner}/${slug}` : "",
  },
};

export default nextConfig;
