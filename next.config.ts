import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The old pages moved into home sections or the solution pages.
  async redirects() {
    return [
      { source: '/soluciones', destination: '/#servicios', permanent: true },
      { source: '/integraciones', destination: '/soluciones/integraciones', permanent: true },
      { source: '/rubros', destination: '/#problemas', permanent: true },
      { source: '/implementacion', destination: '/#proceso', permanent: true },
      { source: '/proyectos', destination: '/#proyectos', permanent: true }
    ];
  }
};

export default nextConfig;
