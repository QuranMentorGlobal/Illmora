import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Pin the workspace root so a stray package-lock.json in a parent directory is
  // not treated as the root (avoids the build-time inference warning).
  turbopack: { root: __dirname },
};

export default nextConfig;
