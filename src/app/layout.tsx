import type { Metadata, Viewport } from 'next';
import { Archivo, JetBrains_Mono } from 'next/font/google';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { ProblemProvider } from '@/lib/problem-state';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-sans', display: 'swap' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

const title = 'NexoLT · Soluciones IT a medida para tu negocio';
const description =
  'Sistemas de gestión, automatizaciones, integraciones y webs a medida para pymes y emprendimientos de Argentina. Elegí tu problema y mirá cómo se resuelve.';

export const metadata: Metadata = {
  metadataBase: new URL('https://nexolt.netlify.app'),
  title,
  description,
  openGraph: {
    title,
    description,
    url: 'https://nexolt.netlify.app/',
    siteName: 'NexoLT',
    images: ['/assets/social/og-image.jpg'],
    locale: 'es_AR',
    type: 'website'
  }
};

export const viewport: Viewport = {
  themeColor: '#060a13',
  colorScheme: 'dark'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" className={`${archivo.variable} ${jetbrainsMono.variable}`}>
      <body>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        <ProblemProvider>
          <SiteHeader />
          <main id="contenido">{children}</main>
          <SiteFooter />
        </ProblemProvider>
      </body>
    </html>
  );
}
