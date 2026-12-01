import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'watchhentai.net' },
      { protocol: 'https', hostname: 'hstorage.xyz' },
    ],
  },
};

export default nextConfig;
