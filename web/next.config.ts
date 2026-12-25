import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['pino'],
  poweredByHeader: false,
};

export default nextConfig;
