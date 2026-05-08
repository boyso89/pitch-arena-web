import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    serverActions: { bodySizeLimit: '2mb' },
  },
  // All pages require auth — skip static prerendering
  output: 'standalone',
};

export default nextConfig;
