import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Montserrat, Open_Sans } from 'next/font/google';
import { FloatingActions } from '@/components/site/floating-actions';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { openGraphBase } from '@/lib/metadata';
import { siteUrl } from '@/lib/site-url';
import { palette } from '@/lib/palette';
import { ProblemProvider } from '@/lib/problem-state';
import './globals.css';

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const openSans = Open_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
// Not preloaded: the mono font only sets small labels, so it shouldn't
// compete with Montserrat (the headline, the LCP element) for the first bytes.
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap', preload: false });

const title = 'SDT · Soluciones IT a medida';
const description =
  'Desarrollo de soluciones IT a medida: sistemas, webs, integraciones, automatizaciones y lo que tu proyecto necesite. Contá qué necesitás y la respuesta llega a tu email.';

// The social image comes from the file convention (src/app/opengraph-image.tsx):
// Next adds it as og:image and twitter:image, with size and alt.
export const metadata: Metadata = {
  // The domain Netlify builds for (see src/lib/site-url.ts).
  metadataBase: new URL(siteUrl()),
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
