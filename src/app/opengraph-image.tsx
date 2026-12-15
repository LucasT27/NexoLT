import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { heroHeadlineLines as headline, slogan } from '@/content/site';
import { accentFill, palette as color } from '@/lib/palette';

/*
 * Social card for every page (Open Graph, and X through og:image).
 * Same world as the hero: the page navy, the SDT logo file as it is, the
 * hero headline and the slogan. A thin problem → system → solved line keeps
 * the meaning of the three signal colors. Rendered once at build time (no
 * dynamic input).
 */

export const alt = `SDT: ${headline.join(' ')}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The logo's viewBox (76 76 2884 712), drawn 50 px tall. */
const LOGO_HEIGHT = 50;
const LOGO_WIDTH = Math.round((2884 / 712) * LOGO_HEIGHT);

/**
 * The approved logo file, as a data URI. Read from public/ at build time
 * (the card is static), so the card and the site share one file.
 */
async function loadLogo(): Promise<string> {
  const svg = await readFile(join(process.cwd(), 'public/brand/sdt-logo.svg'));
  return `data:image/svg+xml;base64,${svg.toString('base64')}`;
}

/**
 * Fetches a static Archivo instance subset to `text` from Google Fonts (the
 * same source next/font already uses at build time). Satori needs TTF/OTF
 * and static instances, which the CSS API serves to non-browser clients.
 * Returns null on any failure; the card then falls back to the built-in font.
 */
async function loadArchivo(axes: string, text: string): Promise<ArrayBuffer | null> {
  try {
    const query = `family=Archivo:wdth,wght@${axes}&text=${encodeURIComponent(text)}`;
    const css = await fetch(`https://fonts.googleapis.com/css2?${query}`, {
      signal: AbortSignal.timeout(8000)
    }).then((res) => (res.ok ? res.text() : ''));
    const src = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    const font = await fetch(src, { signal: AbortSignal.timeout(8000) });
    return font.ok ? await font.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const [logo, display, body] = await Promise.all([
    loadLogo(),
    loadArchivo('120,780', headline.join('')),
    loadArchivo('100,450', slogan)
  ]);

  // Both instances or neither: each one is subset to its own text, so a
  // card with only one would mix faces and miss glyphs.
  const fonts =
    display && body
      ? [
          { name: 'Archivo Display', data: display, weight: 800 as const, style: 'normal' as const },
          { name: 'Archivo', data: body, weight: 400 as const, style: 'normal' as const }
        ]
      : undefined;

  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          padding: '68px 80px 64px',
          backgroundColor: color.bg,
          color: color.ink,
          fontFamily: 'Archivo'
        }}
      >
        <img src={logo} alt="SDT" width={LOGO_WIDTH} height={LOGO_HEIGHT} />

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontFamily: 'Archivo Display',
              fontSize: 66,
              lineHeight: 1.08,
              letterSpacing: '-0.028em'
            }}
          >
            {headline.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </div>
          <div style={{ display: 'flex', marginTop: 28, fontSize: 30, color: color.muted }}>{slogan}</div>
        </div>

        {/* problem → system → solved; the system box wears the logo's
            cyan edge over its teal face, like the hero's core. */}
        <div style={{ display: 'flex', alignItems: 'center', width: 360 }}>
          <div style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color.problem }} />
          <div style={{ flexGrow: 1, height: 2, backgroundColor: color.problem, opacity: 0.55 }} />
          <div
            style={{
              width: 22,
              height: 22,
              border: `2px solid ${color.accent}`,
              borderRadius: 4,
              backgroundColor: accentFill
            }}
          />
          <div style={{ flexGrow: 1, height: 2, backgroundColor: color.solved, opacity: 0.55 }} />
          <div style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color.solved }} />
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
