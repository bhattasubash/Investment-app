import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@investment-platform/ui",
    "@investment-platform/shared-types",
    "@investment-platform/shared-validators",
    "@investment-platform/shared-utils",
    "@investment-platform/shared-constants"
  ],
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'cryptologos.cc',
      },
      {
        protocol: 'https',
        hostname: 'api.qrserver.com',
      },
    ],
  },
};

export default nextConfig;
