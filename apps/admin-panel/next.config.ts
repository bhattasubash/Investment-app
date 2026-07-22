import type { NextConfig } from "next";

const backendApiUrl = process.env.BACKEND_API_URL;

if (process.env.VERCEL && (!backendApiUrl || /localhost|127\.0\.0\.1|\.vercel\.app/i.test(backendApiUrl))) {
  throw new Error('BACKEND_API_URL must be a public backend origin when building on Vercel.');
}

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendApiUrl || 'http://localhost:4000'}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
