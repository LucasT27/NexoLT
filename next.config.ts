import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The old multi-page site moved into sections of the single home.
  async redirects() {
    return [
      { source: '/soluciones', destination: '/#problemas', permanent: true },
      { source: '/integraciones', destination: '/#problemas', permanent: true },
      { source: '/rubros', destination: '/#rubros', permanent: true },
      { source: '/implementacion', destination: '/#proceso', permanent: true },
      { source: '/proyectos', destination: '/', permanent: true }
    ];
  }
};

export default nextConfig;
