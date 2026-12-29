import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'redtail-record.vercel.app',
          },
        ],
        destination: 'https://redtail-records.vercel.app/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
