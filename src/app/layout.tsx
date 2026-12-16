import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Montserrat, Open_Sans } from 'next/font/google';
import { FloatingActions } from '@/components/site/floating-actions';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { openGraphBase } from '@/lib/metadata';
import { palette } from '@/lib/palette';
import { ProblemProvider } from '@/lib/problem-state';
import './globals.css';

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const openSans = Open_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
// Not preloaded: the mono font only sets small labels, so it shouldn't
// compete with Montserrat (the headline, the LCP element) for the first bytes.
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap', preload: false });

const title = 'SDT · Soluciones IT a medida para tu negocio';
const description =
  'Sistemas de gestión, integraciones, webs y automatizaciones a medida para pymes y emprendimientos de Argentina. Contá qué te pasa y la respuesta llega a tu email.';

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
  // The browser chrome around the page takes the dark band's navy.
  themeColor: palette.navyDeep,
  colorScheme: 'light'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" className={`${montserrat.variable} ${openSans.variable} ${jetbrainsMono.variable}`}>
      <body id="top">
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        <ProblemProvider>
          <SiteHeader />
          <main id="contenido">{children}</main>
          <SiteFooter />
          <FloatingActions />
        </ProblemProvider>
      </body>
    </html>
  );
}
