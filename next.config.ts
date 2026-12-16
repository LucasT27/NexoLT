import type { NextConfig } from 'next';
import { securityHeaders } from './src/lib/security-headers';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // CSP and HSTS live here, not in netlify.toml, so `next start` serves them
  // too and they can be checked locally.
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders(process.env.NODE_ENV === 'development') }];
  },
  // The old pages moved into home sections or the solution pages.
  async redirects() {
    return [
      { source: '/soluciones', destination: '/#servicios', permanent: true },
      { source: '/integraciones', destination: '/soluciones/integraciones', permanent: true },
      { source: '/rubros', destination: '/#servicios', permanent: true },
      { source: '/implementacion', destination: '/#proceso', permanent: true }
    ];
  }
};

export default nextConfig;
