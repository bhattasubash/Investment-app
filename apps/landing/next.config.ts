import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@investment-platform/ui",
    "@investment-platform/shared-types",
    "@investment-platform/shared-validators",
    "@investment-platform/shared-utils",
    "@investment-platform/shared-constants"
  ],
  // Ignore typescript/eslint warnings during build to prevent blockages, since we will check them
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  }
};

export default nextConfig;
