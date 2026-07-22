import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.BACKEND_API_URL || 'http://localhost:4000'}/api/:path*`,
      },
    ];
  },
  transpilePackages: [
    "@investment-platform/ui",
    "@investment-platform/shared-types",
    "@investment-platform/shared-validators",
    "@investment-platform/shared-utils",
    "@investment-platform/shared-constants"
  ],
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
