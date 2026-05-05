import path from 'path';
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
  // Permitir tráfico de desarrollo local y túneles
  allowedDevOrigins: ['localhost:9000', 'localhost:9001', '*.trycloudflare.com', '192.168.56.1', 'localhost:9000'],
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:9001/api/:path*' // proxy to bot1
      },
      {
        source: '/socket.io/:path*',
        destination: 'http://localhost:9001/socket.io/:path*' // proxy to bot1
      }
    ];
  },
};

export default nextConfig;
