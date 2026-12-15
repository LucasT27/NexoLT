import type { Metadata, Viewport } from 'next';
import { Archivo, JetBrains_Mono } from 'next/font/google';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { openGraphBase } from '@/lib/metadata';
import { palette } from '@/lib/palette';
import { ProblemProvider } from '@/lib/problem-state';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-sans', display: 'swap' });
// Not preloaded: the mono font only sets small data (chat and log times,
// spreadsheet cells), so it shouldn't compete with Archivo (the headline, the LCP element) for the first bytes.
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap', preload: false });

const title = 'SDT · Soluciones IT a medida para tu negocio';
const description =
  'Sistemas de gestión, automatizaciones, integraciones y webs a medida para pymes y emprendimientos de Argentina. Elegí tu problema y mirá cómo se resuelve.';

// The social image comes from the file convention (src/app/opengraph-image.tsx):
// Next adds it as og:image and twitter:image, with size and alt.
export const metadata: Metadata = {
  metadataBase: new URL('https://nexolt.netlify.app'),
  title,
  description,
  openGraph: { ...openGraphBase, title, description, url: '/' },
  twitter: { card: 'summary_large_image' }
};

export const viewport: Viewport = {
  // The browser chrome around the page takes the page's navy.
  themeColor: palette.bg,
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
